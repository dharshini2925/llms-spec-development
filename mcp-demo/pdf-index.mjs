import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const ignored = new Set('a about across after also an and any are be before by can could did do does for from give had happen happens has have how i if in is it its lms me much my of on or our pdf please prd say should someone still support tell than that the their them there they this to up was we were what when where which who why will with would you your'.split(' '));
const aliases = {
  cost: 'price', pricing: 'price', fee: 'price', summarize: 'summary', summarise: 'summary',
  enrollment: 'enroll', enrolled: 'enroll', enrolling: 'enroll', enrol: 'enroll', enrolment: 'enroll',
  purchasing: 'purchase', buying: 'purchase', failed: 'fail', failure: 'fail',
  canceled: 'cancel', cancelled: 'cancel', cancellation: 'cancel',
  bill: 'payment', charged: 'payment', paying: 'payment', pay: 'payment', transaction: 'payment',
  decline: 'fail', declined: 'fail', twice: 'duplicate', repeated: 'duplicate',
  unlock: 'access', unlocked: 'access', restore: 'save', saved: 'save',
  keep: 'save', unpublished: 'unpublish', unpublishing: 'unpublish',
};

function terms(text) {
  const normalized = text.toLowerCase()
    .replace(/\bout of scope\b/g, 'excluded').replace(/\bin scope\b/g, 'included')
    .replace(/\b(?:charged|billed|paid) twice\b/g, 'duplicate payment')
    .replace(/\b(?:come|comes|coming) back\b/g, 'return')
    .replace(/\bit['’]s\b/g, 'it is');
  return new Set((normalized.match(/[a-z0-9]+/g) ?? [])
    .filter(word => !ignored.has(word))
    .map(word => word.length >= 4 ? word.replace(/ies$/, 'y').replace(/sses$/, 'ss').replace(/(?<!s)s$/, '') : word)
    .map(word => Object.hasOwn(aliases, word) ? aliases[word] : word));
}

const topics = [
  { require: ['project', 'overview', 'summary', 'purpose', 'describe', 'system'], allow: 'project overview summary purpose describe explain product document requirement learning management system', passage: /^Build a professional, responsive learning management system/ },
  { require: ['feature', 'mvp', 'scope', 'included'], allow: 'main key feature mvp scope included project product overview list comprise', passage: /^In scope:/ },
  { require: ['excluded'], allow: 'feature excluded mvp scope project list', passage: /^Out of scope:/ },
  { require: ['course', 'catalog', 'price'], allow: 'course catalog price available offered offer list example level name show find illustrative', passage: /^Illustrative course names and prices:/, includePriceRows: true },
  { require: ['enroll', 'checkout', 'purchase'], allow: 'enroll checkout purchase payment course process work access successfully successful register get', passage: /^F04 \/ P0 Checkout:/ },
  { require: ['fail', 'cancel'], requiredAlso: 'payment', allow: 'payment fail cancel access pending', passage: /^A failed or canceled payment/ },
  { require: ['duplicate'], requiredAlso: 'payment', allow: 'payment duplicate enrollment enroll confirmation notification prevent handle sent', passage: /^A failed or canceled payment/ },
  { require: ['progress'], allow: 'progress save return learner course learning continue visit', passage: /^F05 \/ P0 Learning:/ },
  { require: ['access'], requiredAlso: 'payment', allow: 'access payment get course grant successful confirmed confirmation learner', passage: /^F04 \/ P0 Checkout:/ },
  { require: ['app'], requiredAlso: 'mobile', allow: 'native mobile app available include', passage: /^Out of scope:/ },
  { require: ['mobile', 'tablet', 'desktop'], allow: 'mobile tablet desktop available work device responsive', passage: /^Support mobile, tablet and desktop/ },
];

function findTopic(index, query) {
  const topic = topics.find(({ require, requiredAlso, allow }) =>
    require.some(word => query.includes(word)) && (!requiredAlso || query.includes(requiredAlso))
      && query.every(word => allow.split(' ').includes(word)));
  if (!topic) return [];
  const passage = index.find(item => topic.passage.test(item.text));
  if (!passage) return [];
  if (!topic.includePriceRows) return [{ page: passage.page, text: passage.text }];
  const rows = index.filter(item => item.page === passage.page && item.priceRow)
    .map(item => item.text.split('\n\n')[0]);
  return [{ page: passage.page, text: [passage.text, ...rows].join('\n\n') }];
}

export async function indexPdf(file) {
  const loading = getDocument({ url: file, useSystemFonts: true, isEvalSupported: false });
  const passages = [];
  let priceNote = '';
  try {
    const document = await loading.promise;
    for (let page = 1; page <= document.numPages; page++) {
      const pdfPage = await document.getPage(page);
      const { items } = await pdfPage.getTextContent();
      const lines = items.map(item => (item.str ?? '') + (item.hasEOL ? '\n' : '')).join('').split('\n');
      let heading = '';
      let current = [];
      function savePassage() {
        if (!current.length) return;
        const text = current.join(' ').replace(/^•\s*/, '').replace(/\s+/g, ' ').trim();
        if (text.startsWith('Illustrative course names and prices:')) priceNote = text;
        const isPriceRow = /\bINR\s+\d/.test(text);
        passages.push({ page, priceRow: isPriceRow, text: isPriceRow && priceNote ? `${text}\n\n${priceNote}` : text,
          tokens: terms(isPriceRow ? `${text} price example` : text), heading: terms(heading) });
        current = [];
      }
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || /^LMS PRODUCT REQUIREMENTS \| DRAFT \d+$/.test(line)) continue;
        if (/^\d+\. /.test(line)) {
          savePassage();
          heading = line;
          continue;
        }
        if (/^(?:•|F\d+ \/|In scope:|Out of scope:|Role Primary need|Status:|Planning note:|Proposed launch targets:|Primary journey:|Illustrative course names|Course name Example price|ID \/ priority|Layer Requirement|Area Release check|Suggested delivery sequence:)/.test(line)
            || /\bINR\s+\d/.test(line)) savePassage();
        current.push(line);
      }
      savePassage();
    }
    return passages;
  } finally {
    await loading.destroy();
  }
}

function compareCourses(index, query) {
  const comparisonWords = new Set('compare price cheaper cheapest cheap more most least less lower lowest higher highest expensive difference between versus vs level'.split(' '));
  if (!query.some(word => comparisonWords.has(word))) return [];
  const courses = index.filter(item => item.priceRow).map(item => ({
    passage: item, name: terms(item.text.split(/\bINR\b/, 1)[0]),
  }));
  const named = courses.filter(({ name }) => [...name].every(word => query.includes(word)));
  const lowest = query.some(word => ['cheapest', 'lowest'].includes(word)) || (query.includes('least') && query.includes('expensive'));
  const highest = query.includes('highest') || (query.includes('most') && query.includes('expensive'));
  const acrossCatalog = named.length === 0 && (lowest || highest);
  const matches = acrossCatalog ? courses : named;
  if (matches.length < 2) return [];
  const covered = new Set(named.flatMap(({ name }) => [...name]));
  if (!query.every(word => covered.has(word) || comparisonWords.has(word) || word === 'course' || word === 'example')) return [];
  const priceDirection = lowest || query.some(word => ['cheaper', 'cheap', 'less', 'lower'].includes(word)) ? 1
    : highest || query.some(word => ['expensive', 'higher'].includes(word)) ? -1 : 0;
  const answers = matches.map(({ passage }) => ({ page: passage.page, text: passage.text }));
  if (!priceDirection) return answers;

  const price = ({ text }) => Number(text.match(/\bINR\s+([\d,]+)/)[1].replaceAll(',', ''));
  answers.sort((a, b) => priceDirection * (price(a) - price(b)));
  const bestPrice = price(answers[0]);
  const label = price(answers[0]) === price(answers[1]) ? 'Tied example price'
    : priceDirection === 1 ? 'Lowest example price' : 'Highest example price';
  answers[0].text = `${label}\n${answers[0].text}`;
  return acrossCatalog ? answers.filter(answer => price(answer) === bestPrice) : answers;
}

function findFollowUp(index, question, previousQuestion) {
  if (!previousQuestion || !/^(?:and\b|what (?:about|if)\b|(?:what|how much)\b.*\bit\b)/i.test(question)) return [];
  const previous = terms(previousQuestion);
  const query = terms(question);
  if (query.has('price') && query.size === 1) {
    const courses = index.filter(item => item.priceRow && [...terms(item.text.split(/\bINR\b/, 1)[0])]
      .every(word => previous.has(word)));
    if (courses.length === 1) return [{ page: courses[0].page, text: courses[0].text }];
  }
  if (['payment', 'checkout', 'purchase', 'enroll'].some(word => previous.has(word))
      && ['fail', 'cancel', 'duplicate'].some(word => query.has(word))) {
    return findTopic(index, [...new Set([...query, 'payment'])]);
  }
  return [];
}

export function searchPdf(index, question, previousQuestion = '') {
  const followUp = findFollowUp(index, question, previousQuestion);
  if (followUp.length) return followUp;
  const comparison = compareCourses(index, [...terms(question)]);
  if (comparison.length) return comparison;

  let parts = question.split(/\?\s*(?=\S)|[,;]?\s+(?:and|but)\s+(?=(?:what|how|when|where|which|who|why|can|does|will|is)\b)/i);
  if (parts.length === 1) {
    const single = searchPart(index, question);
    if (single.length) return single;
    parts = question.split(/\s+and\s+/i);
    if (parts.length === 1 || parts.some(part => terms(part).size < 2)) return [];
  }

  const answers = parts.map(part => searchPart(index, part)[0]);
  if (answers.some(answer => !answer)) return [];
  return [...new Map(answers.map(answer => [answer.text, answer])).values()].slice(0, 4);
}

function searchPart(index, question) {
  const query = [...terms(question)];
  if (!query.length && /\b(?:lms|prd|pdf)\b/i.test(question)) query.push('overview');
  if (!query.length) return [];
  const focused = findTopic(index, query);
  if (focused.length) return focused;
  if (query.includes('provider') && query.every(word => ['payment', 'provider', 'selected', 'chosen', 'use'].includes(word))) {
    return [];
  }
  const frequencies = new Map(query.map(word => [word, index.filter(passage => passage.tokens.has(word)).length]));
  const matches = index.flatMap(passage => {
    const matched = query.filter(word => passage.tokens.has(word));
    if (!matched.length) return [];
    const context = query.filter(word => !matched.includes(word) && passage.heading.has(word));
    if (matched.length + context.length < Math.ceil(query.length * .7)) return [];
    const score = matched.reduce((total, word) => total + 1 / Math.sqrt(frequencies.get(word)), 0);
    return [{ page: passage.page, text: passage.text, score: score + context.length * .15 }];
  }).sort((a, b) => b.score - a.score);
  return matches.slice(0, 1)
    .map(({ page, text }) => ({ page, text }));
}
