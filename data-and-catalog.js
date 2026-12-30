const KEYS = {
  repos: 'aqvirel_v15_repos',
  settings: 'aqvirel_v15_settings',
  hearts: 'aqvirel_v15_hearts',
  credits: 'aqvirel_v15_credits'
};
const FIVE_HOURS = 5 * 60 * 60 * 1000;
const CLIENT_BUILD_COST = 40;
const MAX_PROJECT_BYTES = 10 * 1024 * 1024;
const memoryFallback = {};

let state = {
  view: 'home',
  settings: { animations: true, effects: true, sounds: true },
  repos: [],
  hearts: { count: 5, lastReset: Date.now() },
  credits: 0,
  selectedRepoId: null,
  selectedFileId: null,
  runRepoId: null,
  editing: false,
  createMode: null,
  createStep: 1,
  tempRawUrl: '',
  tempHeading: '',
  tempMetaDesc: '',
  tempPrompt: '',
  apiPreset: 'smart_engine',
  apiKey: '',
  agentBusy: false,
  selectedLang: null,
  selectedLesson: null,
  qIndex: 0,
  questions: [],
  askedPromptsSet: new Set(),
  answered: false,
  score: 0,
  codingInput: '',
  langSearch: '',
  lessonBand: 'all',
  bookSelectedLang: 'HTML',
  bookSearch: '',
  catalogFilter: '',
  duePose: 'curious',
  dueMessage: 'Pick any of the 100 languages and 100 lessons. Every question introduces a fresh concept—no repeats!',
  dueVoiceEnabled: true,
  lastBlobUrl: null,
  lastBundledHtml: ''
};

function byteSize(str) {
  return new TextEncoder().encode(String(str || '')).length;
}
function repoBytes(repo) {
  return (repo.files || []).reduce((sum, f) => sum + byteSize(f.content), 0);
}

const QUOTES_LIST = [
  { q: "Every bug you trace by hand turns a mystery into a rule you own.", a: "KRITHIK • AQVIREL Studio" },
  { q: "A clean boundary check today prevents a silent crash tomorrow.", a: "KRITHIK • AQVIREL Studio" },
  { q: "Write code so the next person—including future you—can read why, not just how.", a: "KRITHIK • AQVIREL Studio" },
  { q: "Speed in building comes from clarity in structure, never from skipping fundamentals.", a: "KRITHIK • AQVIREL Studio" },
  { q: "Test edge cases first: zero, empty, negative, and maximum scale always tell the truth.", a: "KRITHIK • AQVIREL Studio" },
  { q: "Good tools amplify your thinking; real mastery lives in understanding the mechanics.", a: "KRITHIK • AQVIREL Studio" }
];
let quoteIdx = 0;

const API_PRESETS = {
  smart_engine: { label: 'AQVIREL 1,000,000-Pattern 3D/2D/Web Engine (40 Credits)', kind: 'smart', endpoint: '', model: 'aqvirel-1m-engine', needsKey: false },
  gemini:       { label: 'Google Gemini API (gemini-helium)', kind: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-helium', needsKey: true },
  gemini_pro:   { label: 'Google Gemini 4 Carbon (gemini-4-carbon)', kind: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-4-carbon', needsKey: true },
  openai:       { label: 'OpenAI (GPT-6.2 Sol)', kind: 'openai', endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-6.2-sol', needsKey: true },
  openai_max:   { label: 'OpenAI Flagship (GPT-6.3 Astra)', kind: 'openai', endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-6.3-astra', needsKey: true },
  anthropic:    { label: 'Anthropic Claude Sonnet 5.6', kind: 'anthropic', endpoint: 'https://api.anthropic.com/v1/messages', model: 'claude-sonnet-5-6', needsKey: true },
  groq:         { label: 'Groq Cloud (Fast OpenAI-Compatible)', kind: 'openai', endpoint: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-3.3-70b-versatile', needsKey: true },
  mistral:      { label: 'Mistral AI (Codestral / Large)', kind: 'openai', endpoint: 'https://api.mistral.ai/v1/chat/completions', model: 'codestral-latest', needsKey: true },
  deepseek:     { label: 'DeepSeek Coder API', kind: 'openai', endpoint: 'https://api.deepseek.com/chat/completions', model: 'deepseek-coder', needsKey: true },
  openrouter:   { label: 'OpenRouter Multi-Model Gateway', kind: 'openai', endpoint: 'https://openrouter.ai/api/v1/chat/completions', model: 'openai/gpt-6.2-sol', needsKey: true },
  ollama:       { label: 'Local Ollama (qwen2.5-coder:7b)', kind: 'ollama', endpoint: 'http://localhost:11434/api/chat', model: 'qwen2.5-coder:7b', needsKey: false }
};

const EXPORT_PLATFORMS_30 = [
  { n: 1, name: 'Wix', url: 'https://www.wix.com', note: 'Template library and drag-and-drop editor.' },
  { n: 2, name: 'WordPress.com', url: 'https://wordpress.com', note: 'Hosted blogs and sites with themes.' },
  { n: 3, name: 'SITE123', url: 'https://www.site123.com', note: 'Guided website builder for quick pages.' },
  { n: 4, name: 'Webador', url: 'https://www.webador.com', note: 'Browser-based builder for simple sites.' },
  { n: 5, name: 'Weebly', url: 'https://www.weebly.com', note: 'Drag-and-drop responsive site editor.' },
  { n: 6, name: 'Jimdo', url: 'https://www.jimdo.com', note: 'Builder for small projects and portfolios.' },
  { n: 7, name: 'Webnode', url: 'https://www.webnode.com', note: 'Multi-page editor in the browser.' },
  { n: 8, name: 'GoDaddy Website Builder', url: 'https://www.godaddy.com/websites/website-builder', note: 'Hosted site builder and domains.' },
  { n: 9, name: 'Strikingly', url: 'https://www.strikingly.com', note: 'Single-page sites and landing pages.' },
  { n: 10, name: 'Ucraft', url: 'https://www.ucraft.com', note: 'Visual website and landing page builder.' },
  { n: 11, name: 'HubSpot CMS Free', url: 'https://www.hubspot.com/products/cms/free', note: 'Web pages paired with forms.' },
  { n: 12, name: 'Bitrix24', url: 'https://www.bitrix24.com/tools/website_builder.php', note: 'Site builder with workspace tools.' },
  { n: 13, name: 'SiteBuilder', url: 'https://www.sitebuilder.com', note: 'Template editor for web pages.' },
  { n: 14, name: 'Webs.com', url: 'https://www.webs.com', note: 'Hosted builder for basic sites.' },
  { n: 15, name: 'Canva Websites', url: 'https://www.canva.com/website-builder', note: 'Turn visual layouts into web pages.' },
  { n: 16, name: 'Webflow', url: 'https://webflow.com', note: 'Visual web design and hosting.' },
  { n: 17, name: 'Carrd', url: 'https://carrd.co', note: 'Single-page profiles and landing pages.' },
  { n: 18, name: 'Google Sites', url: 'https://sites.google.com', note: 'Site editor in Google Workspace.' },
  { n: 19, name: 'Pixpa', url: 'https://www.pixpa.com', note: 'Portfolio and showcase builder.' },
  { n: 20, name: 'Duda', url: 'https://www.duda.co', note: 'Responsive website platform.' },
  { n: 21, name: 'Square Online', url: 'https://squareup.com/us/en/online-store', note: 'Online storefront builder.' },
  { n: 22, name: 'Shopify', url: 'https://www.shopify.com', note: 'Commerce platform for online stores.' },
  { n: 23, name: 'Squarespace', url: 'https://www.squarespace.com', note: 'Template-driven website hosting.' },
  { n: 24, name: 'Hostinger Website Builder', url: 'https://www.hostinger.com/website-builder', note: 'Hosted builder with layout tools.' },
  { n: 25, name: 'IONOS', url: 'https://www.ionos.com/websites/website-builder', note: 'Hosted builder and domain services.' },
  { n: 26, name: 'BigCommerce', url: 'https://www.bigcommerce.com', note: 'Hosted e-commerce platform.' },
  { n: 27, name: 'Elementor', url: 'https://elementor.com', note: 'Visual page builder for WordPress.' },
  { n: 28, name: 'Joomla', url: 'https://www.joomla.org', note: 'Open-source content management system.' },
  { n: 29, name: 'Drupal', url: 'https://www.drupal.org', note: 'Open-source CMS framework.' },
  { n: 30, name: 'PrestaShop', url: 'https://prestashop.com', note: 'Open-source e-commerce platform.' }
];

const LANGUAGES_100 = [
  'Python','JavaScript','TypeScript','C','C++','C#','Java','Go','Rust','Swift',
  'Kotlin','PHP','Ruby','Dart','SQL','R','MATLAB','Bash','PowerShell','Assembly',
  'HTML','CSS','Sass','Less','Perl','Scala','Haskell','Elixir','Clojure','Lua',
  'Groovy','Julia','Objective-C','Visual Basic','COBOL','Fortran','Ada','Lisp','Scheme','Erlang',
  'F#','OCaml','Crystal','Nim','Zig','GDScript','Solidity','Vyper','Move','Cairo',
  'GraphQL','JSON','YAML','TOML','XML','Markdown','LaTeX','WebAssembly','Cython','Racket',
  'Prolog','Smalltalk','Pascal','Delphi','ActionScript','Apex','ABAP','PL/SQL','T-SQL','awk',
  'sed','Zsh','Fish','Batch','Makefile','CMake','Nix','HCL','Dockerfile','Terraform',
  'Verilog','VHDL','SystemVerilog','CUDA','HLSL','GLSL','WGSL','OpenCL','Arduino','MicroPython',
  'CircuitPython','LabVIEW','Scratch','Vala','Hack','Elm','PureScript','Reason','Solang','Bicep'
];

const CATALOG_3D_TYPES = [
  '3D Racing Game', '3D Voxel Minecraft World', '3D Battle Arena Shooter (Free Fire Style)',
  '3D Obby Parkour Tower', '3D Drift Circuit', '3D Space Dogfight', '3D Dungeon Crawler',
  '3D Survival Island', '3D Helicopter Rescue', '3D Rally Track'
];
const CATALOG_2D_TYPES = [
  '2D Kart Racing Game', '2D Minecraft Sandbox', '2D Platformer Runner',
  '2D Brick & Paddle Arcade', '2D Grid Puzzle', '2D Top-Down Arena'
];
const CATALOG_WEB_TYPES = [
  'Professional Cubing Timer', 'Countdown & Stopwatch', 'Scientific Calculator',
  'Kanban Task Board', 'Unit & Currency Converter', 'Markdown & Code Pad'
];
const PATTERN_MODIFIERS = [
  'Turbo', 'Apex', 'Neon', 'Voxel', 'Pro', 'Tactical', 'Chrono', 'Blitz', 'Orbit', 'Prism',
  'Kinetix', 'Stratos', 'Pulse', 'Delta', 'Omega', 'Nova', 'Craft', 'Vanguard', 'Core', 'Prime'
];

function getPatternById(id) {
  const n = Math.max(1, Math.min(1000000, Number(id) || 1));
  const mod = PATTERN_MODIFIERS[(n * 13) % PATTERN_MODIFIERS.length];
  if (n <= 600000) {
    const idx = n - 1;
    const t = CATALOG_3D_TYPES[idx % CATALOG_3D_TYPES.length];
    const track = (idx % 24) + 1;
    return { id: n, bucket: '3D Game', title: `${mod} ${t} — Circuit/Sector ${track} #${n}` };
  }
  if (n <= 900000) {
    const idx = n - 600001;
    const t = CATALOG_2D_TYPES[idx % CATALOG_2D_TYPES.length];
    const stage = (idx % 20) + 1;
    return { id: n, bucket: '2D Game', title: `${mod} ${t} — Stage ${stage} #${n}` };
  }
  const idx = n - 900001;
  const t = CATALOG_WEB_TYPES[idx % CATALOG_WEB_TYPES.length];
  const preset = (idx % 12) + 1;
  return { id: n, bucket: 'Web Project', title: `${mod} ${t} — Preset ${preset} #${n}` };
}

function getLessonDifficulty(lessonNum) {
  if (lessonNum <= 30) return { tier: 'Easy', color: '#6ee7b7', bg: 'rgba(16,185,129,0.14)', border: 'rgba(16,185,129,0.4)' };
  if (lessonNum <= 70) return { tier: 'Medium', color: '#fde68a', bg: 'rgba(245,158,11,0.14)', border: 'rgba(245,158,11,0.4)' };
  return { tier: 'Hard', color: '#fca5a5', bg: 'rgba(239,68,68,0.14)', border: 'rgba(239,68,68,0.4)' };
}

const EASY_TOPICS = [
  'Basic Syntax & Statements', 'Comments & Readability', 'Printing & Output Basics', 'Variables & Naming',
  'Numbers & Arithmetic', 'Strings & Text Basics', 'Booleans & Truth Values', 'Simple Comparisons',
  'Logical AND / OR / NOT', 'If / Else Basics', 'Simple Loops', 'Loop Counters',
  'Basic Functions', 'Function Arguments', 'Return Values', 'Simple Lists / Arrays',
  'Reading Array Elements', 'Updating Array Items', 'Array Length / Size', 'Key-Value Basics',
  'User Input Handling', 'String Formatting', 'Type Checking Basics', 'Type Conversion Basics',
  'Code Blocks & Scope', 'Early Returns', 'Simple Constants', 'Boolean Flags',
  'Basic Trace & Print Debug', 'Mini Beginner Practice'
];
const MEDIUM_TOPICS = [
  'Nested Conditionals & Guards', 'While vs For Loops', 'Iterating Over Collections', 'Filtering & Mapping Data',
  'Default & Optional Parameters', 'Scope & Shadowing', 'Maps, Dictionaries & Sets', 'Nested Data Structures',
  'String Parsing & Splitting', 'Input Validation', 'Try / Catch & Error Values', 'Custom Error Messages',
  'Helper Decomposition', 'Pure vs Stateful Functions', 'State Machines & Modes', 'Event & Loop Timers',
  'Sorting & Ordering', 'Searching & Indexing', 'Copying vs Mutating', 'Boundary & Off-by-One Checks',
  'Modules & Imports', 'Configuration & Constants', 'Formatting & Clean Layout', 'Avoiding Duplicate Logic',
  'Deterministic Calculations', 'Safe Null / Empty Handling', 'Unit Test Thinking', 'Step-by-Step Debugging',
  'Refactoring Loops', 'Intermediate Capstone Pattern'
];
const HARD_TOPICS = [
  'Algorithmic Coding Challenge', 'Data Pipeline Coding Challenge', 'State & Guard Coding Challenge',
  'String & Parser Coding Challenge', 'Search & Sort Coding Challenge', 'Accumulator & Fold Coding Challenge',
  'Boundary & Clamp Coding Challenge', 'Matrix & Grid Coding Challenge', 'Map Aggregation Coding Challenge',
  'Validation & Error Coding Challenge', 'Recursion & Stack Coding Challenge', 'Bitwise & Mask Coding Challenge',
  'Sliding Window Coding Challenge', 'Deduplication Coding Challenge', 'Rate & Limit Coding Challenge',
  'Config Merge Coding Challenge', 'Event Reducer Coding Challenge', 'Path & Graph Step Coding Challenge',
  'Formatter & Serializer Coding Challenge', 'Comparator & Rank Coding Challenge', 'Cache Key Coding Challenge',
  'Diff & Patch Coding Challenge', 'Batch Chunking Coding Challenge', 'Invariant Check Coding Challenge',
  'Timeout & Retry Coding Challenge', 'Scheduler Tick Coding Challenge', 'Expression Eval Coding Challenge',
  'Tree/Node Traversal Coding Challenge', 'Stream Filter/Map Coding Challenge', 'Full System Coding Challenge'
];
const LESSONS_100 = [...EASY_TOPICS, ...MEDIUM_TOPICS, ...HARD_TOPICS];

const ALL_HTML_TAGS = [
  '<!DOCTYPE>','<html>','<head>','<title>','<base>','<link>','<meta>','<style>','<script>','<noscript>',
  '<body>','<header>','<nav>','<main>','<section>','<article>','<aside>','<footer>','<address>','<hgroup>',
  '<h1>','<h2>','<h3>','<h4>','<h5>','<h6>','<p>','<hr>','<pre>','<blockquote>',
  '<ol>','<ul>','<li>','<dl>','<dt>','<dd>','<figure>','<figcaption>','<div>','<span>',
  '<a>','<strong>','<em>','<small>','<s>','<cite>','<q>','<dfn>','<abbr>','<ruby>','<rt>','<rp>',
  '<data>','<time>','<code>','<var>','<samp>','<kbd>','<sub>','<sup>','<i>','<b>',
  '<u>','<mark>','<bdi>','<bdo>','<br>','<wbr>','<ins>','<del>','<picture>','<source>',
  '<img>','<iframe>','<embed>','<object>','<param>','<video>','<audio>','<track>','<map>','<area>',
  '<svg>','<math>','<canvas>','<table>','<caption>','<colgroup>','<col>','<tbody>','<thead>','<tfoot>',
  '<tr>','<td>','<th>','<form>','<label>','<input>','<button>','<select>','<datalist>','<optgroup>',
  '<option>','<textarea>','<output>','<progress>','<meter>','<fieldset>','<legend>','<details>','<summary>','<dialog>'
];

function getSymbolsForLanguage(lang) {
  if (lang === 'HTML') {
    return ALL_HTML_TAGS.map(t => ({ sym: t, role: 'Standard HTML element tag for document structure, media, tables, or forms.' }));
  }
  return [
    { sym: '{ ... }', role: `Block, object, or scope grouping in ${lang}.` },
    { sym: '[ ... ]', role: `Indexed list, array, or subscript access in ${lang}.` },
    { sym: '( ... )', role: `Parameter list, call arguments, or precedence grouping in ${lang}.` },
    { sym: '=> / ->', role: `Arrow mapping, lambda, or return/pointer syntax in ${lang}.` },
    { sym: '=== / ==', role: `Equality comparison operators in ${lang}.` },
    { sym: '&& / || / !', role: `Logical AND, OR, and NOT boolean operators in ${lang}.` },
    { sym: '+= / -= / *=', role: `Compound assignment operators in ${lang}.` },
    { sym: '?: / ??', role: `Conditional ternary or nullish/default fallback operator in ${lang}.` },
    { sym: '... / * / &', role: `Spread, pointer/dereference, or reference/wildcard symbol in ${lang}.` },
    { sym: '// / # / /* */', role: `Line or block comment markers for documentation and notes in ${lang}.` }
  ];
}
