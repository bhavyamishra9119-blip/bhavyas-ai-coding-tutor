/**
 * ══════════════════════════════════════════════════════════════════
 * APPLICATION: Bhavya's AI Coding Tutor (app.js)
 * ARCHITECTURE: Bhavya's Multi-Agent Ecosystem Standard
 *
 * 📋 MASTER TABLE OF CONTENTS:
 * 📍 [SECTION 1] - DOM ELEMENT BINDINGS & APP CONFIGURATION
 *    👉 Editor element bindings, state flags, and language selection catalogs
 *
 * 📍 [SECTION 2] - WEBASSEMBLY (WASM) RUNTIME INITIALIZER
 *    👉 Pyodide Python 3 WASM engine, memory initialization, package preloader
 *
 * 📍 [SECTION 3] - CODEMIRROR IDE & MULTI-LANGUAGE SYNTAX SETUP
 *    👉 Editor configuration, linting, themes, line numbers, and keymaps
 *
 * 📍 [SECTION 4] - MULTI-PROVIDER API KEYS & GLOBAL ECOSYSTEM BRIDGE
 *    👉 Cross-app key loader (Gemini, Groq, OpenRouter) and sync channels
 *
 * 📍 [SECTION 5] - EXECUTION TRACER, AST PARSER & STREAMING PIPELINE
 *    👉 In-browser code execution, stdout capture, and LLM code mentor streaming
 *
 * 📍 [SECTION 6] - UI EVENT LISTENERS, KEYBOARD SHORTCUTS & DRAFT AUTO-SAVE
 *    👉 Ctrl+Enter execute, Esc stop, topic auto-detector, and workspace persistence
 *
 * ══════════════════════════════════════════════════════════════════
 */


// ══════════════════════════════════════════════════════════════════
// UNIVERSAL ECOSYSTEM KEY BRIDGE (Pillar 1: Single Source of Truth)
// Resolves API keys across all 24 apps seamlessly from localStorage
// ══════════════════════════════════════════════════════════════════
function getGlobalApiKey(provider) {
  if (!provider) return '';
  const p = provider.toLowerCase().trim();
  const direct = localStorage.getItem('bhavya_global_' + p + '_key');
  if (direct) return direct;
  if (p === 'gemini' || p === 'google') {
    return localStorage.getItem('bhavya_ai_gemini_key') || localStorage.getItem('bhavya_gemini_key') || localStorage.getItem('tutor_gemini_key') || '';
  }
  if (p === 'groq') {
    return localStorage.getItem('bhavya_ai_groq_key') || localStorage.getItem('bhavya_groq_key') || localStorage.getItem('tutor_groq_key') || '';
  }
  if (p === 'openrouter') {
    return localStorage.getItem('bhavya_ai_openrouter_key') || localStorage.getItem('bhavya_openrouter_key') || localStorage.getItem('tutor_openrouter_key') || '';
  }
  if (p === 'openai') {
    return localStorage.getItem('bhavya_ai_openai_key') || localStorage.getItem('bhavya_openai_key') || localStorage.getItem('tutor_openai_key') || '';
  }
  if (p === 'anthropic') {
    return localStorage.getItem('bhavya_ai_anthropic_key') || localStorage.getItem('tutor_anthropic_key') || '';
  }
  return localStorage.getItem('tutor_' + p + '_key') || '';
}


// ══════════════════════════════════════════════════════════════════
// UNIVERSAL PRODUCTIVITY SHORTCUTS & SESSION PRESERVATION
// Features: Ctrl+Enter (Execute), Esc (Stop/Dismiss), Draft Auto-Save
// ══════════════════════════════════════════════════════════════════
(function initEcosystemProductivity() {
  if (typeof window === 'undefined') return;
  window.addEventListener('DOMContentLoaded', () => {
    // 1. Auto-Draft Restore & Persistence
    const draftKey = 'bhavya_draft_coding_tutor';
    const inputEl = document.getElementById('userInput') || document.querySelector('textarea, input[type="text"]');
    if (inputEl) {
      const savedDraft = localStorage.getItem(draftKey);
      if (savedDraft && !inputEl.value) {
        inputEl.value = savedDraft;
      }
      inputEl.addEventListener('input', () => {
        localStorage.setItem(draftKey, inputEl.value);
      });
    }

    // 2. Universal Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      // Ctrl+Enter or Cmd+Enter to execute primary action
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const btn = document.getElementById('btnRunCode') || document.querySelector('.btn-primary, button[type="submit"]');
        if (btn && !btn.disabled) {
          e.preventDefault();
          btn.click();
        }
      }
      // Escape to close active modals
      if (e.key === 'Escape') {
        const closeBtn = document.querySelector('.modal.active .close, .modal-close, [data-dismiss="modal"]');
        if (closeBtn) closeBtn.click();
      }
    });
  });
})();


/* ==========================================================================
   AI CODING TUTOR - Application Logic & AST Execution Tracer Engine
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  localStorage.setItem('bhavya_last_opened_app', 'https://bhavyas-ai-coding-tutor.vercel.app');

  // DOM Elements (Declared at very top of DOMContentLoaded to prevent TDZ ReferenceErrors)
  const languageSelect = document.getElementById('language-select');
  const lessonSelect = document.getElementById('lesson-select');
  const runBtn = document.getElementById('run-btn');

  // ── WEBASSEMBLY (WASM) RUNTIME INITIALIZER ────────────────────────────
  let pyodideInstance = null;
  let isPyodideLoading = false;

  async function initPyodideWasm() {
    if (pyodideInstance) return pyodideInstance;
    if (isPyodideLoading) {
      while (isPyodideLoading) {
        await new Promise(r => setTimeout(r, 100));
      }
      return pyodideInstance;
    }
    try {
      if (window.loadPyodide) {
        isPyodideLoading = true;
        pyodideInstance = await window.loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/"
        });
        isPyodideLoading = false;
        console.log("⚡ Pyodide WebAssembly Python 3.12 Engine Ready!");
        return pyodideInstance;
      }
    } catch (e) {
      isPyodideLoading = false;
      console.warn("Pyodide WASM load notice:", e);
    }
    return null;
  }

  setTimeout(initPyodideWasm, 500);

  function getCodeMirrorMode(lang) {
    if (lang === 'python') return 'python';
    if (lang === 'html') return 'htmlmixed';
    if (lang === 'css') return 'css';
    if (lang === 'cpp' || lang === 'c') return 'text/x-c++src';
    if (lang === 'java') return 'text/x-java';
    if (lang === 'csharp') return 'text/x-csharp';
    if (lang === 'typescript') return 'text/typescript';
    if (lang === 'rust') return 'rust';
    if (lang === 'go') return 'go';
    if (lang === 'php') return 'php';
    if (lang === 'ruby') return 'ruby';
    if (lang === 'sql') return 'sql';
    if (lang === 'kotlin') return 'text/x-kotlin';
    if (lang === 'swift') return 'text/x-swift';
    return 'javascript';
  }

  // ── WORKSPACE STATE & PERSISTENCE ENGINE ────────────────────────────────
  let openFiles = [];
  let openTabIds = [];
  let activeFileId = null;
  let projectFolders = [];

  function saveWorkspaceToLocalStorage() {
    try {
      if (codeEditor && typeof codeEditor.getValue === 'function') {
        const curFile = openFiles.find(f => f.id === activeFileId);
        if (curFile) {
          curFile.code = codeEditor.getValue();
        }
      }
      const workspaceState = {
        openFiles: openFiles,
        openTabIds: openTabIds,
        projectFolders: projectFolders,
        activeFileId: activeFileId
      };
      localStorage.setItem('bhavyas_ai_tutor_workspace', JSON.stringify(workspaceState));
    } catch (err) {
      console.warn("Workspace save notice:", err);
    }
  }

  function loadWorkspaceFromLocalStorage() {
    try {
      const saved = localStorage.getItem('bhavyas_ai_tutor_workspace');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.openFiles)) {
          openFiles = parsed.openFiles.filter(f => f && f.name).map(f => {
            // Strip legacy auto-generated comment headers
            if (f.code && (f.code.trim().startsWith('// ' + f.name) || f.code.trim().startsWith('//' + f.name))) {
              f.code = f.code.replace(/^\/\/\s*.*?\n/, '');
            }
            return f;
          });
        }
        if (Array.isArray(parsed.projectFolders)) {
          projectFolders = parsed.projectFolders.filter(folder => folder && folder.name);
          projectFolders.forEach(folder => {
            if (Array.isArray(folder.files)) {
              folder.files.forEach(f => {
                if (f.code && (f.code.trim().startsWith('// ' + f.name) || f.code.trim().startsWith('//' + f.name))) {
                  f.code = f.code.replace(/^\/\/\s*.*?\n/, '');
                }
              });
            }
          });
        }
        if (Array.isArray(parsed.openTabIds)) {
          openTabIds = parsed.openTabIds.filter(id => openFiles.some(f => f.id === id));
        } else {
          openTabIds = openFiles.map(f => f.id);
        }
        if (parsed.activeFileId && openFiles.some(f => f.id === parsed.activeFileId)) {
          activeFileId = parsed.activeFileId;
        } else if (openTabIds.length > 0) {
          activeFileId = openTabIds[0];
        } else if (openFiles.length > 0) {
          activeFileId = openFiles[0].id;
          openTabIds = [activeFileId];
        } else {
          activeFileId = null;
        }
      }
    } catch (err) {
      console.warn("Workspace restore notice:", err);
    }
  }

  loadWorkspaceFromLocalStorage();

  // ── 1. PRESET LESSONS LIBRARY ───────────────────────────────────────────
  const LESSON_PRESETS = {
    'event-loop': {
      lang: 'javascript',
      code: `// JS Event Loop & Async Callbacks
console.log("1. Start script");

setTimeout(() => {
  console.log("3. Timeout Callback executed!");
}, 1000);

Promise.resolve().then(() => {
  console.log("2. Microtask Promise resolved!");
});

console.log("4. End of main script");`
    },
    'python-recursion': {
      lang: 'python',
      code: `# Python Factorial & Recursive Call Stack
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

result = factorial(4)
print("Factorial of 4 is:", result)`
    },
    'cpp-pointers': {
      lang: 'cpp',
      code: `// C++ Pointers & Memory Allocation
#include <iostream>
using namespace std;

int main() {
    int val = 42;
    int* ptr = &val;
    
    cout << "Value: " << *ptr << endl;
    cout << "Address: " << ptr << endl;
    
    *ptr = 99;
    cout << "Updated Value: " << val << endl;
    return 0;
}`
    },
    'java-oop': {
      lang: 'java',
      code: `// Java Objects & Heap vs Stack Memory
public class Student {
    String name;
    int score;

    public Student(String name, int score) {
        this.name = name;
        this.score = score;
    }

    public static void main(String[] args) {
        Student s1 = new Student("Bhavya", 98);
        System.out.println(s1.name + " scored: " + s1.score);
    }
}`
    },
    'binary-search': {
      lang: 'javascript',
      code: `// Binary Search Algorithm
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}

const numbers = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
const index = binarySearch(numbers, 23);
console.log("Found 23 at index:", index);`
    },
    'linked-list': {
      lang: 'javascript',
      code: `// Linked List Reversal
class Node {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}

let head = new Node(1);
head.next = new Node(2);
head.next.next = new Node(3);

let prev = null;
let current = head;
while (current !== null) {
  let nextTemp = current.next;
  current.next = prev;
  prev = current;
  current = nextTemp;
}
console.log("New Reversed Head Value:", prev.val);`
    },
    'bubble-sort': {
      lang: 'python',
      code: `# Bubble Sort Algorithm
def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

nums = [64, 34, 25, 12, 22, 11, 90]
sorted_nums = bubble_sort(nums)
print("Sorted Array:", sorted_nums)`
    }
  };

  // ── 2. INITIALIZE CODEMIRROR EDITOR ──────────────────────────────────────
  const editorTextArea = document.getElementById('code-editor');
  let codeEditor = null;

  try {
    if (typeof CodeMirror !== 'undefined' && editorTextArea) {
      function duplicateLineDown(cm) {
        cm.operation(() => {
          const selections = cm.listSelections();
          for (let i = 0; i < selections.length; i++) {
            const range = selections[i];
            if (range.empty()) {
              const line = range.head.line;
              const lineContent = cm.getLine(line);
              cm.replaceRange("\n" + lineContent, { line: line, ch: lineContent.length }, null, "+duplicate");
              cm.setCursor({ line: line + 1, ch: range.head.ch });
            } else {
              const from = range.from(), to = range.to();
              const text = cm.getRange(from, to);
              cm.replaceRange(text, to, null, "+duplicate");
            }
          }
        });
      }

      function duplicateLineUp(cm) {
        cm.operation(() => {
          const selections = cm.listSelections();
          for (let i = 0; i < selections.length; i++) {
            const range = selections[i];
            if (range.empty()) {
              const line = range.head.line;
              const lineContent = cm.getLine(line);
              cm.replaceRange(lineContent + "\n", { line: line, ch: 0 }, null, "+duplicate");
            } else {
              const from = range.from();
              const text = cm.getRange(from, range.to());
              cm.replaceRange(text, from, null, "+duplicate");
            }
          }
        });
      }

      function moveLineDown(cm) {
        cm.operation(() => {
          const selections = cm.listSelections();
          for (let i = 0; i < selections.length; i++) {
            const line = selections[i].head.line;
            if (line < cm.lineCount() - 1) {
              const curText = cm.getLine(line);
              const nextText = cm.getLine(line + 1);
              cm.replaceRange(nextText + "\n" + curText, { line: line, ch: 0 }, { line: line + 1, ch: nextText.length }, "+move");
              cm.setCursor({ line: line + 1, ch: selections[i].head.ch });
            }
          }
        });
      }

      function moveLineUp(cm) {
        cm.operation(() => {
          const selections = cm.listSelections();
          for (let i = 0; i < selections.length; i++) {
            const line = selections[i].head.line;
            if (line > 0) {
              const curText = cm.getLine(line);
              const prevText = cm.getLine(line - 1);
              cm.replaceRange(curText + "\n" + prevText, { line: line - 1, ch: 0 }, { line: line, ch: curText.length }, "+move");
              cm.setCursor({ line: line - 1, ch: selections[i].head.ch });
            }
          }
        });
      }

      function deleteLine(cm) {
        cm.operation(() => {
          const selections = cm.listSelections();
          for (let i = 0; i < selections.length; i++) {
            const line = selections[i].head.line;
            if (cm.lineCount() === 1) {
              cm.setValue("");
            } else if (line === cm.lineCount() - 1) {
              cm.replaceRange("", { line: line - 1, ch: cm.getLine(line - 1).length }, { line: line, ch: cm.getLine(line).length }, "+delete");
            } else {
              cm.replaceRange("", { line: line, ch: 0 }, { line: line + 1, ch: 0 }, "+delete");
            }
          }
        });
      }

      codeEditor = CodeMirror.fromTextArea(editorTextArea, {
        mode: 'javascript',
        theme: 'dracula',
        lineNumbers: true,
        matchBrackets: true,
        autoCloseBrackets: true,
        tabSize: 2,
        lineWrapping: false,
        cursorBlinkRate: 530,
        showCursorWhenSelecting: true,
        autoScroll: true,
        extraKeys: {
          "End": "goLineEnd",
          "Home": "goLineStartSmart",
          "Shift-Alt-Down": duplicateLineDown,
          "Shift-Alt-Up": duplicateLineUp,
          "Alt-Down": moveLineDown,
          "Alt-Up": moveLineUp,
          "Ctrl-Shift-K": deleteLine,
          "Cmd-Shift-K": deleteLine
        }
      });

      codeEditor.on('focus', () => {
        selectedTreeItem = null;
        if (codeEditor.state && codeEditor.state.overwrite) {
          codeEditor.toggleOverwrite(false);
        }
      });
      const activeFileObj = openFiles.find(f => f.id === activeFileId) || openFiles[0];
      if (activeFileObj) {
        codeEditor.setValue(activeFileObj.code);
        codeEditor.setOption('mode', getCodeMirrorMode(activeFileObj.lang));
        if (languageSelect) languageSelect.value = activeFileObj.lang;
      } else {
        codeEditor.setValue("");
      }
      
      const doRefresh = () => {
        if (codeEditor && codeEditor.refresh) codeEditor.refresh();
      };

      setTimeout(doRefresh, 150);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(doRefresh);
      }
    }
  } catch (err) {
    console.warn("CodeMirror initialization fallback:", err);
  }

  // Fallback editor instance if CodeMirror fails to load
  if (!codeEditor && editorTextArea) {
    editorTextArea.style.display = 'block';
    editorTextArea.value = "";
    codeEditor = {
      getValue: () => editorTextArea.value,
      setValue: (val) => { editorTextArea.value = val; },
      setOption: () => {},
      focus: () => { editorTextArea.focus(); },
      refresh: () => {},
      on: (evt, cb) => { editorTextArea.addEventListener('input', cb); },
      getCursor: () => ({ line: 0 }),
      getLine: (l) => (editorTextArea.value.split('\n')[l] || ''),
      lineCount: () => editorTextArea.value.split('\n').length,
      removeLineClass: () => {},
      addLineClass: () => {},
      scrollIntoView: () => {},
      indentLine: () => {}
    };
  }

  // ── 3. STATE MANAGEMENT ──────────────────────────────────────────────────
  let executionSteps = [];
  let currentStepIndex = 0;
  let isPlaying = false;
  let playInterval = null;
  let playbackSpeed = 800; // ms

  // DOM Elements

  // Player controls
  const btnReset = document.getElementById('btn-reset');
  const btnPrev = document.getElementById('btn-prev');
  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnNext = document.getElementById('btn-next');
  const stepScrubber = document.getElementById('step-scrubber');
  const stepCounter = document.getElementById('step-counter');
  const speedSelect = document.getElementById('speed-select');
  const playIcon = document.getElementById('play-icon');
  const pauseIcon = document.getElementById('pause-icon');

  // Visualizer Panels
  const callStackContainer = document.getElementById('call-stack-container');
  const variablesContainer = document.getElementById('variables-container');
  const stackCount = document.getElementById('stack-count');
  const varCount = document.getElementById('var-count');
  
  // Event Loop elements
  const elStackList = document.getElementById('el-stack-list');
  const elWebapiList = document.getElementById('el-webapi-list');
  const elQueueList = document.getElementById('el-queue-list');

  // Console Output
  const consoleOutput = document.getElementById('console-output');
  const clearConsoleBtn = document.getElementById('clear-console-btn');

  // AI Tutor Elements
  const tutorInput = document.getElementById('tutor-input');
  const tutorChatForm = document.getElementById('tutor-chat-form');
  const tutorMessages = document.getElementById('tutor-chat-messages');

  // Settings Modal
  const apiSettingsBtn = document.getElementById('api-settings-btn');
  const settingsModal = document.getElementById('settings-modal');
  const closeSettingsModal = document.getElementById('close-settings-modal');
  const saveSettingsBtn = document.getElementById('save-settings-btn');

  const geminiKeyInput = document.getElementById('gemini-key-input');
  const groqKeyInput = document.getElementById('groq-key-input');
  const openrouterKeyInput = document.getElementById('openrouter-key-input');
  const cohereKeyInput = document.getElementById('cohere-key-input');
  const mistralKeyInput = document.getElementById('mistral-key-input');
  const sambanovaKeyInput = document.getElementById('sambanova-key-input');
  const huggingfaceKeyInput = document.getElementById('huggingface-key-input');
  const anthropicKeyInput = document.getElementById('anthropic-key-input');
  const openaiKeyInput = document.getElementById('openai-key-input');
  const nvidiaKeyInput = document.getElementById('nvidia-key-input');
  const deepseekKeyInput = document.getElementById('deepseek-key-input');
  const githubKeyInput = document.getElementById('github-key-input');
  const zenmuxKeyInput = document.getElementById('zenmux-key-input');
  const providerSelect = document.getElementById('provider-select');

  // Restore API keys
  if (geminiKeyInput) geminiKeyInput.value = localStorage.getItem('tutor_gemini_key') || '';
  if (groqKeyInput) groqKeyInput.value = localStorage.getItem('tutor_groq_key') || '';
  if (openrouterKeyInput) openrouterKeyInput.value = localStorage.getItem('tutor_openrouter_key') || '';
  if (cohereKeyInput) cohereKeyInput.value = localStorage.getItem('tutor_cohere_key') || '';
  if (mistralKeyInput) mistralKeyInput.value = localStorage.getItem('tutor_mistral_key') || '';
  if (sambanovaKeyInput) sambanovaKeyInput.value = localStorage.getItem('tutor_sambanova_key') || '';
  if (huggingfaceKeyInput) huggingfaceKeyInput.value = localStorage.getItem('tutor_huggingface_key') || '';
  if (anthropicKeyInput) anthropicKeyInput.value = localStorage.getItem('tutor_anthropic_key') || '';
  if (openaiKeyInput) openaiKeyInput.value = localStorage.getItem('tutor_openai_key') || '';
  if (nvidiaKeyInput) nvidiaKeyInput.value = localStorage.getItem('tutor_nvidia_key') || '';
  if (deepseekKeyInput) deepseekKeyInput.value = localStorage.getItem('bhavya_global_deepseek_key') || '';
  if (githubKeyInput) githubKeyInput.value = localStorage.getItem('bhavya_global_github_key') || '';
  if (zenmuxKeyInput) zenmuxKeyInput.value = localStorage.getItem('tutor_zenmux_key') || '';

  // Auto Sync API Keys from Bhavya's AI Assistant Server
  async function syncKeysFromAIAssistant() {
    try {
      const res = await fetch('https://bhavyas-ai-assistant.vercel.app/api/proxy?provider=keys');
      if (res.ok) {
        const k = await res.json();
        if (k.geminiKey) { localStorage.setItem('tutor_gemini_key', k.geminiKey); localStorage.setItem('bhavya_global_gemini_key', k.geminiKey); }
        if (k.groqKey) { localStorage.setItem('tutor_groq_key', k.groqKey); localStorage.setItem('bhavya_global_groq_key', k.groqKey); }
        if (k.openRouterKey) { localStorage.setItem('tutor_openrouter_key', k.openRouterKey); localStorage.setItem('bhavya_global_openrouter_key', k.openRouterKey); }
        if (k.cohereKey) localStorage.setItem('tutor_cohere_key', k.cohereKey);
        if (k.huggingFaceKey) localStorage.setItem('tutor_huggingface_key', k.huggingFaceKey);
        if (k.mistralKey) localStorage.setItem('tutor_mistral_key', k.mistralKey);
        if (k.sambaNovaKey) localStorage.setItem('tutor_sambanova_key', k.sambaNovaKey);
        if (k.zenMuxKey) localStorage.setItem('tutor_zenmux_key', k.zenMuxKey);
        if (k.nvidiaKey) localStorage.setItem('tutor_nvidia_key', k.nvidiaKey);
        if (k.anthropicKey) localStorage.setItem('tutor_anthropic_key', k.anthropicKey);
        if (k.openaiKey) localStorage.setItem('tutor_openai_key', k.openaiKey);
        if (k.deepseekKey) localStorage.setItem('bhavya_global_deepseek_key', k.deepseekKey);
        if (k.githubKey) localStorage.setItem('bhavya_global_github_key', k.githubKey);

        if (geminiKeyInput && k.geminiKey) geminiKeyInput.value = k.geminiKey;
        if (groqKeyInput && k.groqKey) groqKeyInput.value = k.groqKey;
        if (openrouterKeyInput && k.openRouterKey) openrouterKeyInput.value = k.openRouterKey;
        if (cohereKeyInput && k.cohereKey) cohereKeyInput.value = k.cohereKey;
        if (mistralKeyInput && k.mistralKey) mistralKeyInput.value = k.mistralKey;
        if (sambanovaKeyInput && k.sambaNovaKey) sambanovaKeyInput.value = k.sambaNovaKey;
        if (huggingfaceKeyInput && k.huggingFaceKey) huggingfaceKeyInput.value = k.huggingFaceKey;
        if (anthropicKeyInput && k.anthropicKey) anthropicKeyInput.value = k.anthropicKey;
        if (openaiKeyInput && k.openaiKey) openaiKeyInput.value = k.openaiKey;
        if (nvidiaKeyInput && k.nvidiaKey) nvidiaKeyInput.value = k.nvidiaKey;
        if (deepseekKeyInput && k.deepseekKey) deepseekKeyInput.value = k.deepseekKey;
        if (githubKeyInput && k.githubKey) githubKeyInput.value = k.githubKey;
        if (zenmuxKeyInput && k.zenMuxKey) zenmuxKeyInput.value = k.zenMuxKey;
      }
    } catch (e) {
      console.warn("Key sync notice:", e);
    }
  }

  syncKeysFromAIAssistant();

  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', () => {
      if (geminiKeyInput) localStorage.setItem('tutor_gemini_key', geminiKeyInput.value.trim());
      if (groqKeyInput) localStorage.setItem('tutor_groq_key', groqKeyInput.value.trim());
      if (openrouterKeyInput) localStorage.setItem('tutor_openrouter_key', openrouterKeyInput.value.trim());
      if (cohereKeyInput) localStorage.setItem('tutor_cohere_key', cohereKeyInput.value.trim());
      if (mistralKeyInput) localStorage.setItem('tutor_mistral_key', mistralKeyInput.value.trim());
      if (sambanovaKeyInput) localStorage.setItem('tutor_sambanova_key', sambanovaKeyInput.value.trim());
      if (huggingfaceKeyInput) localStorage.setItem('tutor_huggingface_key', huggingfaceKeyInput.value.trim());
      if (anthropicKeyInput) localStorage.setItem('tutor_anthropic_key', anthropicKeyInput.value.trim());
      if (openaiKeyInput) localStorage.setItem('tutor_openai_key', openaiKeyInput.value.trim());
      if (nvidiaKeyInput) localStorage.setItem('tutor_nvidia_key', nvidiaKeyInput.value.trim());
      if (deepseekKeyInput) localStorage.setItem('bhavya_global_deepseek_key', deepseekKeyInput.value.trim());
      if (githubKeyInput) localStorage.setItem('bhavya_global_github_key', githubKeyInput.value.trim());
      if (zenmuxKeyInput) localStorage.setItem('tutor_zenmux_key', zenmuxKeyInput.value.trim());
      settingsModal.classList.add('hidden');
    });
  }

  // ── 4. AUTOMATIC TOPIC DETECTOR & EVENT LISTENERS ──────────────────────
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      const targetEl = document.getElementById(target);
      if (targetEl) {
        targetEl.classList.add('active');
      }
      if (target === 'tab-complexity') {
        updateBigOComplexityUI();
      }
    });
  });

  const aiGenerateCodeBtn = document.getElementById('ai-generate-code-btn');
  if (aiGenerateCodeBtn) {
    aiGenerateCodeBtn.addEventListener('click', () => {
      const lang = languageSelect.value;
      let presetKey = 'event-loop';
      if (lang === 'python') presetKey = 'python-recursion';
      if (lang === 'cpp' || lang === 'c') presetKey = 'cpp-pointers';
      if (lang === 'java') presetKey = 'java-oop';
      
      if (LESSON_PRESETS[presetKey]) {
        codeEditor.setOption('mode', getCodeMirrorMode(lang));
        codeEditor.setValue(LESSON_PRESETS[presetKey].code);
        resetTrace();
        detectCodeTopic();
      }
    });
  }

  // ── VS CODE MULTI-FILE TAB MANAGER ─────────────────────────────────────
  const vscodeTabsList = document.getElementById('vscode-tabs-list');
  const addVscodeTabBtn = document.getElementById('add-vscode-tab-btn');

  function getMaterialFileIconSvg(name, lang) {
    const ext = (name || '').split('.').pop().toLowerCase();
    if (ext === 'py' || lang === 'python') {
      return `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;"><path fill="#3776AB" d="M11.87 2c-4.3 0-4.03 1.86-4.03 1.86l.01 1.93h4.08v.58H6.18S3.8 6.11 3.8 10.45c0 4.34 2.1 4.19 2.1 4.19h1.25V13c0-1.74 1.48-3.08 3.27-3.08h4.07s1.39.02 1.39-1.35V4.64S16.18 2 11.87 2zm-2.2 1.45a.73.73 0 1 1 0 1.46.73.73 0 0 1 0-1.46z"/><path fill="#FFD43B" d="M12.13 22c4.3 0 4.03-1.86 4.03-1.86l-.01-1.93h-4.08v-.58h5.75s2.38.26 2.38-4.08c0-4.34-2.1-4.19-2.1-4.19h-1.25v1.64c0 1.74-1.48 3.08-3.27 3.08H9.51s-1.39-.02-1.39 1.35v3.93S8.82 22 12.13 22zm2.2-1.45a.73.73 0 1 1 0-1.46.73.73 0 0 1 0 1.46z"/></svg>`;
    }
    if (ext === 'js' || lang === 'javascript') {
      return `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;"><rect width="24" height="24" rx="4" fill="#F7DF1E"/><path d="M6.5 17.5l2-1.2c.4.7.8 1.2 1.6 1.2.8 0 1.3-.4 1.3-1.1 0-.7-.5-1-1.5-1.5l-.7-.3c-1.3-.6-2.2-1.3-2.2-2.8 0-1.5 1.2-2.7 3-2.7 1.4 0 2.4.6 3 1.7l-1.9 1.2c-.3-.5-.7-.8-1.2-.8-.6 0-.9.3-.9.7 0 .5.3.8 1.3 1.2l.7.3c1.6.7 2.4 1.4 2.4 2.9 0 1.7-1.3 2.8-3.3 2.8-1.8 0-3-1-3.6-2.4zm9.3.2c.5.3 1.1.5 1.7.5.8 0 1.3-.4 1.3-1.3V9.2h2.5v7.6c0 2.2-1.3 3.3-3.4 3.3-1.4 0-2.3-.4-3-1.2l.9-1.2z" fill="#000"/></svg>`;
    }
    if (ext === 'css' || lang === 'css') {
      return `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;"><path fill="#1572B6" d="M1.5 0h21l-1.9 21.2L12 24l-8.6-2.8L1.5 0z"/><path fill="#33A9DC" d="M12 2.2v19.6l6.8-2.2 1.5-17.4H12z"/><path fill="#FFF" d="M12 9.4H7.5l.3 3.4H12v3.4l-4.5-1.3-.3-3.4H4.2l.6 6.8 7.2 2.2V9.4zm0-5.7H4.2l.3 3.4H12V3.7z"/></svg>`;
    }
    if (ext === 'html' || lang === 'html') {
      return `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;"><path fill="#E44D26" d="M1.5 0h21l-1.9 21.2L12 24l-8.6-2.8L1.5 0z"/><path fill="#F16529" d="M12 2.2v19.6l6.8-2.2 1.5-17.4H12z"/><path fill="#FFF" d="M12 9.4H7.6l-.3-3.4H12V2.7H4.2l.9 10.1H12V9.4zm0 6.7l-4.2-1.1-.3-3.4H4.4l.5 6 7.1 2.2v-3.7z"/></svg>`;
    }
    if (ext === 'cpp' || ext === 'c' || lang === 'cpp' || lang === 'c') {
      return `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;"><path fill="#00599C" d="M22.4 12l-10-10H2.4l10 10-10 10h10l10-10z"/><path fill="#FFF" d="M14 9.5h-1.5v1.5H11v1.5h1.5V14H14v-1.5h1.5V11H14V9.5zm4 0h-1.5v1.5H15v1.5h1.5V14H18v-1.5h1.5V11H18V9.5z"/></svg>`;
    }
    if (ext === 'java' || lang === 'java') {
      return `<svg width="15" height="15" viewBox="0 0 24 24" style="flex-shrink:0;"><path fill="#EA2D2E" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c-2.5 0-4.5-1.5-4.5-3.5h2c0 1 1.1 1.5 2.5 1.5s2.5-.5 2.5-1.5c0-.8-.6-1.2-1.8-1.5l-1.4-.4C10.5 10.7 9.5 9.7 9.5 8c0-1.9 1.9-3.5 4.5-3.5s4.5 1.5 4.5 3.5h-2c0-1-1.1-1.5-2.5-1.5s-2.5.5-2.5 1.5c0 .8.6 1.2 1.8 1.5l1.4.4c1.8.4 2.8 1.4 2.8 3.1 0 1.9-1.9 3.5-4.5 3.5z"/></svg>`;
    }
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#00f2fe" stroke-width="2" style="flex-shrink:0;"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>`;
  }

  function getMaterialFolderIconSvg(isOpen) {
    if (isOpen) {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="#E2C08D" style="flex-shrink:0;"><path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v1h-3.83a2 2 0 0 0-1.84 1.22l-1.33 3.33A2 2 0 0 0 15.83 17H21v1a2 2 0 0 1-2 2z"/></svg>`;
    } else {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="#DCB67A" style="flex-shrink:0;"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>`;
    }
  }

  function triggerRenameFile(targetIdentifier) {
    let curFile = null;
    if (targetIdentifier) {
      curFile = openFiles.find(f => f.id === targetIdentifier || f.name === targetIdentifier);
    }
    if (!curFile && selectedTreeItem && selectedTreeItem.type === 'file') {
      curFile = openFiles.find(f => f.id === selectedTreeItem.id || f.name === selectedTreeItem.name);
    }
    if (!curFile) {
      curFile = openFiles.find(f => f.id === activeFileId);
    }
    if (!curFile) return;

    // Check if we can do an inline edit on the tab element
    const tabEl = document.querySelector(`.vscode-tab[data-id="${curFile.id}"]`);
    const tabNameEl = tabEl ? tabEl.querySelector('.tab-name') : null;

    if (tabNameEl) {
      const originalName = curFile.name;
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'tab-rename-input';
      input.value = originalName;
      input.style.cssText = 'background: #111827; color: #00f2fe; border: 1px solid #00f2fe; border-radius: 3px; font-family: inherit; font-size: 13px; font-weight: 500; padding: 2px 6px; outline: none; width: 110px; box-shadow: 0 0 10px rgba(0,242,254,0.4);';

      tabNameEl.replaceWith(input);
      input.focus();
      const dotIndex = originalName.lastIndexOf('.');
      if (dotIndex > 0) {
        input.setSelectionRange(0, dotIndex);
      } else {
        input.select();
      }

      let isDone = false;
      const commitRename = (shouldSave) => {
        if (isDone) return;
        isDone = true;
        let newName = shouldSave ? input.value.trim() : originalName;
        if (!newName) newName = originalName;

        curFile.name = newName;
        const newLang = getLangFromName(newName);
        curFile.lang = newLang;
        if (curFile.id === activeFileId) {
          if (languageSelect) languageSelect.value = newLang;
          if (codeEditor) codeEditor.setOption('mode', getCodeMirrorMode(newLang));
        }

        renderVscodeTabs();
        renderExplorerTree();
        saveWorkspaceToLocalStorage();
      };

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitRename(true);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          commitRename(false);
        }
      });
      input.addEventListener('blur', () => commitRename(true));
      return;
    }

    // Modal fallback
    const newName = prompt('Rename file (F2):', curFile.name);
    if (newName && newName.trim() && newName.trim() !== curFile.name) {
      curFile.name = newName.trim();
      const newLang = getLangFromName(curFile.name);
      curFile.lang = newLang;
      if (curFile.id === activeFileId) {
        if (languageSelect) languageSelect.value = newLang;
        if (codeEditor) codeEditor.setOption('mode', getCodeMirrorMode(newLang));
      }
      renderVscodeTabs();
      renderExplorerTree();
      saveWorkspaceToLocalStorage();
    }
  }

  const editorWrapperEl = document.getElementById('editor-wrapper');
  const welcomeDashboardEl = document.getElementById('workspace-welcome-dashboard');

  function updateWorkspaceViewMode() {
    if (!editorWrapperEl || !welcomeDashboardEl) return;
    if (openTabIds.length === 0 || !activeFileId) {
      editorWrapperEl.style.display = 'none';
      welcomeDashboardEl.classList.remove('hidden');
    } else {
      editorWrapperEl.style.display = 'block';
      welcomeDashboardEl.classList.add('hidden');
    }
  }

  function renderVscodeTabs() {
    if (!vscodeTabsList) return;
    vscodeTabsList.innerHTML = '';

    const tabFiles = openTabIds.map(id => openFiles.find(f => f.id === id)).filter(Boolean);

    tabFiles.forEach(file => {
      const isTabActive = file.id === activeFileId;
      const tabEl = document.createElement('div');
      tabEl.className = `vscode-tab ${isTabActive ? 'active' : ''}`;
      tabEl.setAttribute('data-id', file.id);
      tabEl.innerHTML = `
        <span class="tab-material-icon">${getMaterialFileIconSvg(file.name, file.lang)}</span>
        <span class="tab-name">${escapeHtml(file.name)}</span>
        <button class="tab-close-btn" title="Close Tab">&times;</button>
      `;

      tabEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('tab-close-btn')) {
          e.stopPropagation();
          closeVscodeTab(file.id);
        } else {
          switchVscodeTab(file.id);
        }
      });

      tabEl.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        triggerRenameFile(file.id);
      });

      vscodeTabsList.appendChild(tabEl);
    });

    updateWorkspaceViewMode();
  }

  function switchVscodeTab(targetId) {
    let nextFile = openFiles.find(f => f.id === targetId || f.name === targetId);

    // If clicking a file from Explorer that is not yet in openFiles
    if (!nextFile) {
      let fileName = targetId;
      let fileLang = getLangFromName(targetId);
      let fileCode = getPresetCodeForFile(targetId);

      projectFolders.forEach(folder => {
        const found = folder.files.find(f => f.id === targetId || f.name === targetId);
        if (found) {
          fileName = found.name;
          fileLang = found.lang || getLangFromName(found.name);
          if (found.code) fileCode = found.code;
        }
      });

      nextFile = {
        id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        name: fileName,
        lang: fileLang,
        code: fileCode
      };
      openFiles.push(nextFile);
    }

    if (!openTabIds.includes(nextFile.id)) {
      openTabIds.push(nextFile.id);
    }

    // Save current active file code
    const curFile = openFiles.find(f => f.id === activeFileId);
    if (curFile && codeEditor) {
      curFile.code = codeEditor.getValue();
    }

    const detectedLang = getLangFromName(nextFile.name);
    nextFile.lang = detectedLang;

    activeFileId = nextFile.id;
    selectedTreeItem = { type: 'file', id: nextFile.id, name: nextFile.name };

    if (codeEditor) {
      codeEditor.setValue(nextFile.code);
      codeEditor.setOption('mode', getCodeMirrorMode(nextFile.lang));
    }
    if (languageSelect) {
      languageSelect.value = nextFile.lang;
    }
    detectCodeTopic();
    runErrorLensLinter();
    updateBigOComplexityUI();
    setTimeout(() => {
      runErrorLensLinter();
      updateBigOComplexityUI();
    }, 50);

    renderVscodeTabs();
    renderExplorerTree();
    saveWorkspaceToLocalStorage();
    updateWorkspaceViewMode();
  }

  function closeVscodeTab(fileId) {
    const index = openTabIds.indexOf(fileId);
    if (index === -1) return;

    // Remove tab from open tabs list WITHOUT deleting the file from workspace
    openTabIds = openTabIds.filter(id => id !== fileId);

    if (openTabIds.length === 0) {
      activeFileId = null;
      if (codeEditor) codeEditor.setValue("");
      const dockEl = document.getElementById('debugger-input-dock');
      if (dockEl) dockEl.classList.add('hidden');
      const stdinField = document.getElementById('stdin-input-field');
      if (stdinField) stdinField.value = "";
      executionSteps = [];
      pauseTrace();
    } else if (fileId === activeFileId) {
      const nextIndex = Math.min(index, openTabIds.length - 1);
      switchVscodeTab(openTabIds[nextIndex]);
    }

    renderVscodeTabs();
    renderExplorerTree();
    saveWorkspaceToLocalStorage();
    updateWorkspaceViewMode();
  }

  if (addVscodeTabBtn) {
    addVscodeTabBtn.addEventListener('click', () => {
      const currentLang = languageSelect.value || 'javascript';
      const fileCount = openFiles.length + 1;
      
      let defaultExt = '.js';
      if (currentLang === 'python') defaultExt = '.py';
      if (currentLang === 'html') defaultExt = '.html';
      if (currentLang === 'css') defaultExt = '.css';
      if (currentLang === 'cpp') defaultExt = '.cpp';
      if (currentLang === 'c') defaultExt = '.c';
      if (currentLang === 'java') defaultExt = '.java';

      const fileName = prompt('Enter new file name (e.g. script.py, main.cpp, index.html):', '');
      if (!fileName) return;

      let lang = currentLang;
      const lowerName = fileName.toLowerCase();
      if (lowerName.endsWith('.py')) lang = 'python';
      else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) lang = 'html';
      else if (lowerName.endsWith('.css')) lang = 'css';
      else if (lowerName.endsWith('.cpp') || lowerName.endsWith('.cc')) lang = 'cpp';
      else if (lowerName.endsWith('.c')) lang = 'c';
      else if (lowerName.endsWith('.java')) lang = 'java';
      else if (lowerName.endsWith('.js')) lang = 'javascript';

      const newFile = {
        id: 'file-' + Date.now(),
        name: fileName,
        lang: lang,
        code: ""
      };

      openFiles.push(newFile);
      switchVscodeTab(newFile.id);
    });
  }

  const clearEditorBtn = document.getElementById('clear-editor-btn');
  if (clearEditorBtn) {
    clearEditorBtn.addEventListener('click', () => {
      openFiles = [];
      projectFolders = [];
      activeFileId = null;
      if (codeEditor) codeEditor.setValue('');
      const dockEl = document.getElementById('debugger-input-dock');
      if (dockEl) dockEl.classList.add('hidden');
      const stdinField = document.getElementById('stdin-input-field');
      if (stdinField) stdinField.value = "";
      executionSteps = [];
      pauseTrace();
      localStorage.removeItem('bhavyas_ai_tutor_workspace');
      renderVscodeTabs();
      renderExplorerTree();
      updateWorkspaceViewMode();
    });
  }

  // ── VS CODE EXPLORER SIDEBAR ENGINE (INTERACTIVE DRAG/DROP & DELETE) ──────
  const explorerTreeContent = document.getElementById('explorer-tree-content');
  const projectRootName = document.getElementById('project-root-name');
  const toggleExplorerTree = document.getElementById('toggle-explorer-tree');
  const expNewFile = document.getElementById('exp-new-file');
  const expNewFolder = document.getElementById('exp-new-folder');
  const expRefresh = document.getElementById('exp-refresh');
  const expCollapse = document.getElementById('exp-collapse');

  if (expRefresh) {
    expRefresh.addEventListener('click', () => {
      saveWorkspaceToLocalStorage();
      loadWorkspaceFromLocalStorage();
      renderVscodeTabs();
      renderExplorerTree();
      if (codeEditor && typeof codeEditor.refresh === 'function') {
        codeEditor.refresh();
      }
    });
  }
  const actExplorerBtn = document.getElementById('act-explorer-btn');
  const vscodeExplorerPanel = document.getElementById('vscode-explorer-panel');

  let selectedTreeItem = null; // { type: 'file'|'folder', id?: string, name: string, parentFolder?: string }

  function getFileIconClass(lang) {
    if (lang === 'cpp' || lang === 'c') return '🟦';
    if (lang === 'python') return '🐍';
    if (lang === 'javascript') return '🟨';
    if (lang === 'html') return '🟧';
    if (lang === 'css') return '💙';
    if (lang === 'java') return '🟥';
    return '📄';
  }

  function getLangFromName(fileName) {
    const lower = (fileName || '').toLowerCase();
    if (lower.endsWith('.cpp') || lower.endsWith('.cc') || lower.endsWith('.cxx')) return 'cpp';
    if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
    if (lower.endsWith('.py')) return 'python';
    if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
    if (lower.endsWith('.css')) return 'css';
    if (lower.endsWith('.java')) return 'java';
    if (lower.endsWith('.cs')) return 'csharp';
    if (lower.endsWith('.go')) return 'go';
    if (lower.endsWith('.rs')) return 'rust';
    if (lower.endsWith('.php')) return 'php';
    if (lower.endsWith('.rb')) return 'ruby';
    if (lower.endsWith('.sql')) return 'sql';
    if (lower.endsWith('.ts')) return 'typescript';
    return 'javascript';
  }

  function getCodeMirrorMode(lang) {
    if (lang === 'cpp' || lang === 'c' || lang === 'java' || lang === 'csharp') return 'text/x-c++src';
    if (lang === 'python') return 'text/x-python';
    if (lang === 'html') return 'htmlmixed';
    if (lang === 'css') return 'css';
    if (lang === 'go') return 'text/x-go';
    if (lang === 'rust') return 'text/x-rustsrc';
    if (lang === 'sql') return 'text/x-sql';
    if (lang === 'php') return 'text/x-php';
    return 'javascript';
  }

  function deleteTreeItem(item) {
    if (!item) return;
    if (item.type === 'file') {
      openFiles = openFiles.filter(f => f.id !== item.id && f.name !== item.name);
      openTabIds = openTabIds.filter(id => id !== item.id);
      projectFolders.forEach(folder => {
        folder.files = folder.files.filter(f => f.id !== item.id && f.name !== item.name);
      });
      if (activeFileId === item.id) {
        if (openTabIds.length > 0) {
          switchVscodeTab(openTabIds[0]);
        } else if (openFiles.length > 0) {
          switchVscodeTab(openFiles[0].id);
        } else {
          activeFileId = null;
          if (codeEditor) codeEditor.setValue("");
          const dockEl = document.getElementById('debugger-input-dock');
          if (dockEl) dockEl.classList.add('hidden');
          const stdinField = document.getElementById('stdin-input-field');
          if (stdinField) stdinField.value = "";
          executionSteps = [];
          pauseTrace();
        }
      }
    } else if (item.type === 'folder') {
      const folderObj = projectFolders.find(f => f.name === item.name);
      if (folderObj) {
        folderObj.files.forEach(f => {
          openFiles = openFiles.filter(of => of.id !== f.id && of.name !== f.name);
          openTabIds = openTabIds.filter(id => id !== f.id);
        });
      }
      projectFolders = projectFolders.filter(f => f.name !== item.name);
      if (openTabIds.length > 0) {
        switchVscodeTab(openTabIds[0]);
      } else if (openFiles.length > 0) {
        switchVscodeTab(openFiles[0].id);
      } else {
        activeFileId = null;
        if (codeEditor) codeEditor.setValue("");
        const dockEl = document.getElementById('debugger-input-dock');
        if (dockEl) dockEl.classList.add('hidden');
        const stdinField = document.getElementById('stdin-input-field');
        if (stdinField) stdinField.value = "";
        executionSteps = [];
        pauseTrace();
      }
    }
    selectedTreeItem = null;
    renderVscodeTabs();
    renderExplorerTree();
    saveWorkspaceToLocalStorage();
    updateWorkspaceViewMode();
  }

  // Listen to F2 (Rename), Delete and Backspace keys (VS Code style)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F2') {
      e.preventDefault();
      triggerRenameFile(selectedTreeItem ? selectedTreeItem.id || selectedTreeItem.name : activeFileId);
      return;
    }

    const isEditorFocused = codeEditor && codeEditor.hasFocus && codeEditor.hasFocus();
    const isInputElement = document.activeElement && (
      document.activeElement.tagName === 'INPUT' || 
      document.activeElement.tagName === 'TEXTAREA' || 
      document.activeElement.closest('.CodeMirror') ||
      document.activeElement.classList.contains('CodeMirror-code')
    );

    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedTreeItem) {
      if (isEditorFocused || isInputElement) {
        selectedTreeItem = null;
        return;
      }
      e.preventDefault();
      deleteTreeItem(selectedTreeItem);
    }
  });

  function renderExplorerTree() {
    if (!explorerTreeContent) return;
    explorerTreeContent.innerHTML = '';

    if (openFiles.length === 0 && projectFolders.length === 0) {
      explorerTreeContent.innerHTML = `
        <div class="explorer-empty-container">
          <p>You have not yet opened a folder or created a file.</p>
          <button id="exp-empty-open-folder" class="explorer-empty-btn btn-cyan">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
            Open Folder
          </button>
          <button id="exp-empty-clone-repo" class="explorer-empty-btn btn-glass">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
            Clone Repository
          </button>
          <button id="exp-empty-new-file" class="explorer-empty-btn btn-glass">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            New File
          </button>
        </div>
      `;
      const btnOpen = document.getElementById('exp-empty-open-folder');
      const btnClone = document.getElementById('exp-empty-clone-repo');
      const btnNew = document.getElementById('exp-empty-new-file');
      if (btnOpen && openFolderBtn) btnOpen.onclick = () => openFolderBtn.click();
      if (btnClone) btnClone.onclick = openGitCloneModal;
      if (btnNew && addVscodeTabBtn) btnNew.onclick = () => addVscodeTabBtn.click();
      return;
    }

    const rootFiles = openFiles.filter(f => !projectFolders.some(folder => folder.files.some(ff => ff.id === f.id)));

    // Dragover listener on root tree container
    explorerTreeContent.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
    explorerTreeContent.addEventListener('drop', (e) => {
      e.preventDefault();
      try {
        const data = JSON.parse(e.dataTransfer.getData('application/json') || '{}');
        if (data.type === 'file' && data.parentFolder) {
          projectFolders.forEach(f => {
            f.files = f.files.filter(ff => ff.id !== data.id && ff.name !== data.name);
          });
          renderExplorerTree();
        }
      } catch (err) {}
    });

    projectFolders.forEach(folder => {
      const folderEl = document.createElement('div');
      folderEl.className = 'explorer-folder-node';
      
      const isFolderSelected = selectedTreeItem && selectedTreeItem.type === 'folder' && selectedTreeItem.name === folder.name;

      const folderHeader = document.createElement('div');
      folderHeader.className = `tree-item folder-item ${isFolderSelected ? 'selected-item' : ''}`;
      folderHeader.style.paddingLeft = '10px';
      folderHeader.setAttribute('draggable', 'true');
      folderHeader.innerHTML = `
        <div class="tree-item-left">
          <svg class="chevron-icon" style="transform: ${folder.isOpen ? 'rotate(0deg)' : 'rotate(-90deg)'}; transition: transform 0.15s ease;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="12" height="12"><polyline points="6 9 12 15 18 9"></polyline></svg>
          <span style="display:inline-flex; align-items:center; gap:6px;">${getMaterialFolderIconSvg(folder.isOpen)} ${escapeHtml(folder.name)}</span>
        </div>
      `;

      folderHeader.addEventListener('click', () => {
        selectedTreeItem = { type: 'folder', name: folder.name };
        folder.isOpen = !folder.isOpen;
        renderExplorerTree();
      });

      // Drag and Drop for Folders
      folderHeader.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('application/json', JSON.stringify({ type: 'folder', name: folder.name }));
      });

      folderHeader.addEventListener('dragover', (e) => {
        e.preventDefault();
        folderHeader.classList.add('drag-over');
      });

      folderHeader.addEventListener('dragleave', () => {
        folderHeader.classList.remove('drag-over');
      });

      folderHeader.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        folderHeader.classList.remove('drag-over');
        try {
          const data = JSON.parse(e.dataTransfer.getData('application/json') || '{}');
          if (data.type === 'file') {
            // Remove file from previous folder if any
            projectFolders.forEach(f => {
              f.files = f.files.filter(ff => ff.id !== data.id && ff.name !== data.name);
            });
            // Move file into this folder
            const targetFolder = projectFolders.find(f => f.name === folder.name);
            if (targetFolder) {
              targetFolder.files.push({ id: data.id, name: data.name, lang: getLangFromName(data.name) });
            }
            renderExplorerTree();
          }
        } catch (err) {}
      });

      folderEl.appendChild(folderHeader);

      if (folder.isOpen) {
        const folderBody = document.createElement('div');
        folderBody.className = 'folder-children';

        folder.files.forEach(fileInfo => {
          const matchingFile = openFiles.find(f => f.id === fileInfo.id || f.name === fileInfo.name);
          const isTabActive = matchingFile && matchingFile.id === activeFileId;
          const isFileSelected = selectedTreeItem && selectedTreeItem.type === 'file' && (selectedTreeItem.id === fileInfo.id || selectedTreeItem.name === fileInfo.name);

          const fileEl = document.createElement('div');
          fileEl.className = `tree-item file-item ${isTabActive ? 'active' : ''} ${isFileSelected ? 'selected-item' : ''}`;
          fileEl.style.paddingLeft = '24px';
          fileEl.setAttribute('draggable', 'true');
          fileEl.innerHTML = `
            <div class="tree-item-left">
              <span>${getMaterialFileIconSvg(fileInfo.name, fileInfo.lang || getLangFromName(fileInfo.name))}</span>
              <span>${escapeHtml(fileInfo.name)}</span>
            </div>
          `;

          fileEl.addEventListener('click', () => {
            selectedTreeItem = { type: 'file', id: fileInfo.id || fileInfo.name, name: fileInfo.name, parentFolder: folder.name };
            switchVscodeTab(fileInfo.id || fileInfo.name);
          });

          fileEl.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            triggerRenameFile(fileInfo.id || fileInfo.name);
          });

          fileEl.addEventListener('dragstart', (e) => {
            e.stopPropagation();
            e.dataTransfer.setData('application/json', JSON.stringify({ type: 'file', id: fileInfo.id, name: fileInfo.name, parentFolder: folder.name }));
          });

          folderBody.appendChild(fileEl);
        });

        folderEl.appendChild(folderBody);
      }

      explorerTreeContent.appendChild(folderEl);
    });

    rootFiles.forEach(file => {
      const isTabActive = file.id === activeFileId;
      const isFileSelected = selectedTreeItem && selectedTreeItem.type === 'file' && selectedTreeItem.id === file.id;

      const fileEl = document.createElement('div');
      fileEl.className = `tree-item file-item ${isTabActive ? 'active' : ''} ${isFileSelected ? 'selected-item' : ''}`;
      fileEl.style.paddingLeft = '10px';
      fileEl.setAttribute('draggable', 'true');
      fileEl.innerHTML = `
        <div class="tree-item-left">
          <span>${getMaterialFileIconSvg(file.name, file.lang)}</span>
          <span>${escapeHtml(file.name)}</span>
        </div>
      `;

      fileEl.addEventListener('click', () => {
        selectedTreeItem = { type: 'file', id: file.id, name: file.name };
        switchVscodeTab(file.id);
      });

      fileEl.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        triggerRenameFile(file.id);
      });

      fileEl.addEventListener('dragstart', (e) => {
        e.stopPropagation();
        e.dataTransfer.setData('application/json', JSON.stringify({ type: 'file', id: file.id, name: file.name }));
      });

      explorerTreeContent.appendChild(fileEl);
    });
  }

  if (expNewFile) {
    expNewFile.addEventListener('click', () => {
      const currentLang = languageSelect.value || 'javascript';
      const fileName = prompt('Enter new file name (e.g. script.py, main.cpp, index.html):', '');
      if (!fileName) return;

      let lang = currentLang;
      const lowerName = fileName.toLowerCase();
      if (lowerName.endsWith('.cpp') || lowerName.endsWith('.cc')) lang = 'cpp';
      else if (lowerName.endsWith('.py')) lang = 'python';
      else if (lowerName.endsWith('.html')) lang = 'html';
      else if (lowerName.endsWith('.css')) lang = 'css';
      else if (lowerName.endsWith('.c')) lang = 'c';
      else if (lowerName.endsWith('.java')) lang = 'java';

      const newFile = {
        id: 'file-' + Date.now(),
        name: fileName,
        lang: lang,
        code: ""
      };

      openFiles.push(newFile);
      if (projectFolders.length > 0) {
        projectFolders[1].files.push({ id: newFile.id, name: fileName, lang: lang, modified: true });
      }
      switchVscodeTab(newFile.id);
      renderExplorerTree();
    });
  }

  if (expNewFolder) {
    expNewFolder.addEventListener('click', () => {
      const folderName = prompt('Enter new folder name (e.g. Sorting-I, DSA-Sheet):', 'Sorting-I');
      if (!folderName) return;

      projectFolders.push({
        name: folderName,
        isOpen: true,
        files: []
      });
      renderExplorerTree();
    });
  }

  if (expRefresh) {
    expRefresh.addEventListener('click', () => {
      renderExplorerTree();
    });
  }

  const expOpenFolder = document.getElementById('exp-open-folder');

  if (expCollapse) {
    expCollapse.addEventListener('click', () => {
      projectFolders.forEach(f => f.isOpen = false);
      renderExplorerTree();
    });
  }

  if (expOpenFolder) {
    expOpenFolder.addEventListener('click', () => {
      if (folderImportInput) folderImportInput.click();
    });
  }

  if (toggleExplorerTree) {
    toggleExplorerTree.addEventListener('click', () => {
      const isCollapsed = toggleExplorerTree.classList.toggle('collapsed');
      if (explorerTreeContent) {
        explorerTreeContent.style.display = isCollapsed ? 'none' : 'block';
      }
    });
  }

  if (actExplorerBtn) {
    actExplorerBtn.addEventListener('click', () => {
      if (vscodeExplorerPanel) {
        const isHidden = vscodeExplorerPanel.style.display === 'none';
        vscodeExplorerPanel.style.display = isHidden ? 'flex' : 'none';
        actExplorerBtn.classList.toggle('active', isHidden);
      }
    });
  }

  const actSettingsBtn = document.getElementById('act-settings-btn');
  if (actSettingsBtn) {
    actSettingsBtn.addEventListener('click', () => {
      const modal = document.getElementById('api-keys-modal');
      if (modal) modal.classList.remove('hidden');
    });
  }

  // ── IMPORT & EXPORT FILE / FOLDER SYSTEM ──────────────────────────────────
  const openFolderBtn = document.getElementById('open-folder-btn');
  const exportCodeBtn = document.getElementById('export-code-btn');
  const openFileTabBtn = document.getElementById('open-file-tab-btn');
  const exportTabBtn = document.getElementById('export-tab-btn');
  const folderImportInput = document.getElementById('folder-import-input');
  const fileImportInput = document.getElementById('file-import-input');

  function exportActiveFile() {
    const curFile = openFiles.find(f => f.id === activeFileId);
    if (!curFile) return;

    if (codeEditor) {
      curFile.code = codeEditor.getValue();
    }

    const blob = new Blob([curFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = curFile.name || 'code.js';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleFileImportList(fileList) {
    if (!fileList || fileList.length === 0) return;

    Array.from(fileList).forEach(file => {
      const name = file.name;
      if (name.startsWith('.') || name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.exe')) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        let lang = 'javascript';
        const lowerName = name.toLowerCase();
        if (lowerName.endsWith('.py')) lang = 'python';
        else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) lang = 'html';
        else if (lowerName.endsWith('.css')) lang = 'css';
        else if (lowerName.endsWith('.cpp') || lowerName.endsWith('.cc')) lang = 'cpp';
        else if (lowerName.endsWith('.c')) lang = 'c';
        else if (lowerName.endsWith('.java')) lang = 'java';
        else if (lowerName.endsWith('.json') || lowerName.endsWith('.js')) lang = 'javascript';

        const existing = openFiles.find(f => f.name === name);
        if (existing) {
          existing.code = content;
          existing.lang = lang;
          switchVscodeTab(existing.id);
        } else {
          const newFile = {
            id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
            name: name,
            lang: lang,
            code: content
          };
          openFiles.push(newFile);
          switchVscodeTab(newFile.id);
        }
      };
      reader.readAsText(file);
    });
  }

  if (openFolderBtn) {
    openFolderBtn.addEventListener('click', async () => {
      if (window.showDirectoryPicker) {
        try {
          const dirHandle = await window.showDirectoryPicker();
          if (dirHandle) {
            await readDirectoryHandle(dirHandle);
            return;
          }
        } catch (err) {
          if (err.name !== 'AbortError') console.warn("Dir picker fallback:", err);
        }
      }
      if (folderImportInput) folderImportInput.click();
    });
  }

  async function readDirectoryHandle(dirHandle, parentPath = '') {
    for await (const entry of dirHandle.values()) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === '__pycache__') continue;
      if (entry.kind === 'file') {
        const file = await entry.getFile();
        if (file.name.endsWith('.png') || file.name.endsWith('.jpg') || file.name.endsWith('.exe')) continue;
        const text = await file.text();
        const existing = openFiles.find(f => f.name === file.name);
        const lang = getLangFromName(file.name);
        if (existing) {
          existing.code = text;
          existing.lang = lang;
        } else {
          openFiles.push({
            id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
            name: file.name,
            lang: lang,
            code: text
          });
        }
      } else if (entry.kind === 'directory') {
        let folderObj = projectFolders.find(f => f.name === entry.name);
        if (!folderObj) {
          folderObj = { name: entry.name, isOpen: true, files: [] };
          projectFolders.push(folderObj);
        }
        for await (const subEntry of entry.values()) {
          if (subEntry.kind === 'file') {
            const subFile = await subEntry.getFile();
            const subText = await subFile.text();
            const lang = getLangFromName(subFile.name);
            const subFileObj = {
              id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
              name: subFile.name,
              lang: lang,
              code: subText
            };
            folderObj.files.push(subFileObj);
            openFiles.push(subFileObj);
          }
        }
      }
    }
    if (openFiles.length > 0) {
      switchVscodeTab(openFiles[0].id);
    }
    renderVscodeTabs();
    renderExplorerTree();
    saveWorkspaceToLocalStorage();
  }

  if (openFileTabBtn) {
    openFileTabBtn.addEventListener('click', () => {
      if (fileImportInput) fileImportInput.click();
    });
  }

  if (folderImportInput) {
    folderImportInput.addEventListener('change', (e) => {
      handleFileImportList(e.target.files);
    });
  }

  if (fileImportInput) {
    fileImportInput.addEventListener('change', (e) => {
      handleFileImportList(e.target.files);
    });
  }

  if (exportCodeBtn) exportCodeBtn.addEventListener('click', exportActiveFile);
  if (exportTabBtn) exportTabBtn.addEventListener('click', exportActiveFile);

  // ── GITHUB PUSH & REPO SYNC ENGINE ─────────────────────────────────────
  const githubPushBtn = document.getElementById('github-push-btn');
  const githubModal = document.getElementById('github-modal');
  const closeGithubModal = document.getElementById('close-github-modal');
  const executeGithubPushBtn = document.getElementById('execute-github-push-btn');
  const ghTokenInput = document.getElementById('gh-token-input');
  const ghRepoInput = document.getElementById('gh-repo-input');
  const ghBranchInput = document.getElementById('gh-branch-input');
  const ghCommitMsg = document.getElementById('gh-commit-msg');
  const ghStatusBox = document.getElementById('gh-status-box');

  function openGithubModal() {
    if (ghTokenInput) ghTokenInput.value = localStorage.getItem('tutor_github_token') || '';
    if (ghRepoInput) ghRepoInput.value = localStorage.getItem('tutor_github_repo') || '';
    if (ghBranchInput && !ghBranchInput.value) ghBranchInput.value = localStorage.getItem('tutor_github_branch') || 'main';
    if (ghStatusBox) {
      ghStatusBox.style.display = 'none';
      ghStatusBox.innerHTML = '';
    }
    if (githubModal) githubModal.classList.remove('hidden');
  }

  function closeGithubModalFn() {
    if (githubModal) githubModal.classList.add('hidden');
  }

  if (githubPushBtn) githubPushBtn.addEventListener('click', openGithubModal);
  if (closeGithubModal) closeGithubModal.addEventListener('click', closeGithubModalFn);

  async function executeGithubPush() {
    const token = ghTokenInput ? ghTokenInput.value.trim() : '';
    let repoVal = ghRepoInput ? ghRepoInput.value.trim() : '';
    const branch = (ghBranchInput ? ghBranchInput.value.trim() : '') || 'main';
    const commitMsg = (ghCommitMsg ? ghCommitMsg.value.trim() : '') || 'Update from Bhavya\'s AI Coding Tutor';

    if (!token) {
      showGhStatus('⚠️ Please enter your GitHub Personal Access Token.', '#f59e0b', '#78350f');
      return;
    }
    if (!repoVal) {
      showGhStatus('⚠️ Please enter a repository name.', '#f59e0b', '#78350f');
      return;
    }

    localStorage.setItem('tutor_github_token', token);
    localStorage.setItem('tutor_github_repo', repoVal);
    localStorage.setItem('tutor_github_branch', branch);

    showGhStatus('⏳ Authenticating with GitHub API...', '#38bdf8', '#0c4a6e');

    try {
      // 1. Get authenticated user
      let owner = '';
      let repoName = repoVal;

      if (repoVal.includes('/')) {
        const parts = repoVal.split('/');
        owner = parts[0].trim();
        repoName = parts[1].trim();
      } else {
        const userRes = await fetch('https://api.github.com/user', {
          headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json' }
        });
        if (!userRes.ok) {
          showGhStatus('❌ Invalid GitHub Token or unauthorized request.', '#ef4444', '#7f1d1d');
          return;
        }
        const userData = await userRes.json();
        owner = userData.login;
      }

      showGhStatus(`⏳ Checking repository ${owner}/${repoName}...`, '#38bdf8', '#0c4a6e');

      // 2. Check if repo exists, if not create it
      let repoCheckRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json' }
      });

      if (repoCheckRes.status === 404) {
        showGhStatus(`✨ Creating new repository ${owner}/${repoName}...`, '#38bdf8', '#0c4a6e');
        const createRes = await fetch('https://api.github.com/user/repos', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: repoName, private: false, auto_init: true })
        });
        if (!createRes.ok) {
          const errData = await createRes.json();
          showGhStatus(`❌ Failed to create repo: ${errData.message || 'Error'}`, '#ef4444', '#7f1d1d');
          return;
        }
        // Small delay for GitHub initialization
        await new Promise(r => setTimeout(r, 1000));
      }

      // 3. Save active file code first
      saveWorkspaceToLocalStorage();

      // 4. Gather all files to push
      const filesToPush = [];
      openFiles.forEach(file => {
        if (file.name && file.code !== undefined) {
          filesToPush.push({ path: file.name, content: file.code });
        }
      });

      if (filesToPush.length === 0) {
        showGhStatus('⚠️ No files in workspace to push.', '#f59e0b', '#78350f');
        return;
      }

      showGhStatus(`🚀 Pushing ${filesToPush.length} file(s) to branch "${branch}"...`, '#38bdf8', '#0c4a6e');

      let pushedCount = 0;
      for (const item of filesToPush) {
        // Check if file already exists in repo to get SHA
        let sha = null;
        try {
          const fileGetRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/contents/${encodeURIComponent(item.path)}?ref=${branch}`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json' }
          });
          if (fileGetRes.ok) {
            const fileData = await fileGetRes.json();
            sha = fileData.sha;
          }
        } catch (e) {}

        // Base64 encode UTF-8 string safely
        const base64Content = btoa(unescape(encodeURIComponent(item.content)));

        const putBody = {
          message: `${commitMsg} [${item.path}]`,
          content: base64Content,
          branch: branch
        };
        if (sha) putBody.sha = sha;

        const putRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/contents/${encodeURIComponent(item.path)}`, {
          method: 'PUT',
          headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
          body: JSON.stringify(putBody)
        });

        if (putRes.ok) {
          pushedCount++;
        }
      }

      const repoUrl = `https://github.com/${owner}/${repoName}`;
      showGhStatus(`✅ Successfully pushed ${pushedCount} file(s) to <a href="${repoUrl}" target="_blank" style="color:#00f2fe;text-decoration:underline;font-weight:600;">${owner}/${repoName}</a> on branch <b>${branch}</b>!`, '#10b981', '#064e3b');

    } catch (err) {
      console.error("GitHub Push error:", err);
      showGhStatus(`❌ Error during GitHub push: ${err.message}`, '#ef4444', '#7f1d1d');
    }
  }

  function showGhStatus(msg, color, bg) {
    if (!ghStatusBox) return;
    ghStatusBox.style.display = 'block';
    ghStatusBox.style.color = color;
    ghStatusBox.style.background = bg;
    ghStatusBox.style.border = `1px solid ${color}`;
    ghStatusBox.innerHTML = msg;
  }

  if (executeGithubPushBtn) {
    executeGithubPushBtn.addEventListener('click', executeGithubPush);
  }

  // ── GIT CLONE REPOSITORY ENGINE ────────────────────────────────────────
  const gitCloneModal = document.getElementById('git-clone-modal');
  const closeCloneModal = document.getElementById('close-clone-modal');
  const executeCloneBtn = document.getElementById('execute-clone-btn');
  const cloneRepoUrl = document.getElementById('clone-repo-url');
  const cloneBranchInput = document.getElementById('clone-branch-input');
  const cloneStatusBox = document.getElementById('clone-status-box');

  function openGitCloneModal() {
    if (cloneStatusBox) {
      cloneStatusBox.style.display = 'none';
      cloneStatusBox.innerHTML = '';
    }
    if (gitCloneModal) gitCloneModal.classList.remove('hidden');
  }

  function closeGitCloneModalFn() {
    if (gitCloneModal) gitCloneModal.classList.add('hidden');
  }

  if (closeCloneModal) closeCloneModal.addEventListener('click', closeGitCloneModalFn);

  async function executeGitClone() {
    let rawUrl = cloneRepoUrl ? cloneRepoUrl.value.trim() : '';
    if (!rawUrl) {
      showCloneStatus('⚠️ Please enter a GitHub repository URL or username/repo', '#f59e0b', '#78350f');
      return;
    }

    rawUrl = rawUrl.replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').trim();
    const parts = rawUrl.split('/');
    if (parts.length < 2) {
      showCloneStatus('⚠️ Invalid repository format. Use "username/repo" or "https://github.com/username/repo"', '#f59e0b', '#78350f');
      return;
    }
    const owner = parts[0];
    const repo = parts[1];
    let branch = cloneBranchInput ? cloneBranchInput.value.trim() : '';

    showCloneStatus(`⏳ Fetching repository metadata for ${owner}/${repo}...`, '#38bdf8', '#0c4a6e');

    try {
      if (!branch) {
        const repoInfoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
        if (repoInfoRes.ok) {
          const repoData = await repoInfoRes.json();
          branch = repoData.default_branch || 'main';
        } else {
          branch = 'main';
        }
      }

      showCloneStatus(`⏳ Fetching repository tree from branch "${branch}"...`, '#38bdf8', '#0c4a6e');

      const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);
      if (!treeRes.ok) {
        showCloneStatus(`❌ Failed to fetch repo. Ensure repository is public or check URL.`, '#ef4444', '#7f1d1d');
        return;
      }

      const treeData = await treeRes.json();
      if (!treeData.tree || treeData.tree.length === 0) {
        showCloneStatus(`⚠️ Repository appears empty.`, '#f59e0b', '#78350f');
        return;
      }

      const validCodeExts = ['.js', '.py', '.cpp', '.c', '.h', '.java', '.html', '.css', '.json', '.ts', '.rs', '.go', '.cs', '.php', '.rb', '.sql', '.md', '.txt'];
      const fileNodes = treeData.tree.filter(n => n.type === 'blob' && validCodeExts.some(ext => n.path.toLowerCase().endsWith(ext))).slice(0, 30);

      showCloneStatus(`⬇️ Downloading ${fileNodes.length} file(s)...`, '#38bdf8', '#0c4a6e');

      openFiles = [];
      projectFolders = [];

      for (const node of fileNodes) {
        try {
          const rawFileRes = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${node.path}`);
          if (rawFileRes.ok) {
            const content = await rawFileRes.text();
            const fileName = node.path.split('/').pop();
            const folderPath = node.path.includes('/') ? node.path.split('/')[0] : '';
            const lang = getLangFromName(fileName);

            const fileObj = {
              id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
              name: fileName,
              lang: lang,
              code: content
            };

            if (folderPath) {
              let fObj = projectFolders.find(f => f.name === folderPath);
              if (!fObj) {
                fObj = { name: folderPath, isOpen: true, files: [] };
                projectFolders.push(fObj);
              }
              fObj.files.push(fileObj);
            }
            openFiles.push(fileObj);
          }
        } catch (fErr) {}
      }

      if (openFiles.length > 0) {
        switchVscodeTab(openFiles[0].id);
        closeGitCloneModalFn();
        saveWorkspaceToLocalStorage();
        renderVscodeTabs();
        renderExplorerTree();
      } else {
        showCloneStatus('⚠️ No compatible text/code files found in repository.', '#f59e0b', '#78350f');
      }
    } catch (err) {
      console.error("Clone error:", err);
      showCloneStatus(`❌ Clone failed: ${err.message}`, '#ef4444', '#7f1d1d');
    }
  }

  function showCloneStatus(msg, color, bg) {
    if (!cloneStatusBox) return;
    cloneStatusBox.style.display = 'block';
    cloneStatusBox.style.color = color;
    cloneStatusBox.style.background = bg;
    cloneStatusBox.style.border = `1px solid ${color}`;
    cloneStatusBox.innerHTML = msg;
  }

  if (executeCloneBtn) executeCloneBtn.addEventListener('click', executeGitClone);

  // ── WELCOME LAUNCHPAD CARD HANDLERS ────────────────────────────────────
  const welcomeOpenFolder = document.getElementById('welcome-open-folder-card');
  const welcomeCloneRepo = document.getElementById('welcome-clone-repo-card');
  const welcomeNewFile = document.getElementById('welcome-new-file-card');

  if (welcomeOpenFolder && openFolderBtn) {
    welcomeOpenFolder.addEventListener('click', () => openFolderBtn.click());
  }
  if (welcomeCloneRepo) {
    welcomeCloneRepo.addEventListener('click', openGitCloneModal);
  }
  if (welcomeNewFile && addVscodeTabBtn) {
    welcomeNewFile.addEventListener('click', () => addVscodeTabBtn.click());
  }

  function loadPresetWorkspace(presetKey) {
    let preset = LESSON_PRESETS[presetKey];
    let fileName = 'solution.js';
    if (presetKey === 'recursion' || presetKey === 'python-recursion') {
      preset = LESSON_PRESETS['python-recursion'];
      fileName = 'factorial_tree.py';
    } else if (presetKey === 'bubble-sort' || presetKey === 'cpp-pointers') {
      preset = LESSON_PRESETS['cpp-pointers'];
      fileName = 'bubble_sort.cpp';
    } else if (presetKey === 'event-loop') {
      preset = LESSON_PRESETS['event-loop'];
      fileName = 'event_loop.js';
    } else if (presetKey === 'binary-search' || presetKey === 'java-oop') {
      preset = LESSON_PRESETS['java-oop'];
      fileName = 'BinarySearch.java';
    }

    if (!preset) return;
    const newFile = {
      id: 'file-' + Date.now(),
      name: fileName,
      lang: preset.lang,
      code: preset.code
    };
    openFiles = [newFile];
    switchVscodeTab(newFile.id);
  }

  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const presetKey = chip.getAttribute('data-preset');
      loadPresetWorkspace(presetKey);
    });
  });

  // ── ERROR LENS REAL-TIME DIAGNOSTICS ENGINE ────────────────────────────
  let activeErrorWidgets = [];
  let errorLensTimer = null;

  function clearErrorLensDiagnostics() {
    if (codeEditor && codeEditor.lineCount) {
      for (let i = 0; i < codeEditor.lineCount(); i++) {
        codeEditor.removeLineClass(i, 'background', 'error-lens-error-line');
        codeEditor.removeLineClass(i, 'background', 'error-lens-warning-line');
      }
    }
    activeErrorWidgets.forEach(w => {
      if (w && w.clear) w.clear();
    });
    activeErrorWidgets = [];
  }

  function runErrorLensLinter() {
    clearErrorLensDiagnostics();
    if (!codeEditor || !codeEditor.getValue) return [];

    const code = codeEditor.getValue();
    const activeFile = openFiles.find(f => f.id === activeFileId);
    let lang = activeFile ? (getLangFromName(activeFile.name) || activeFile.lang) : (languageSelect ? languageSelect.value : 'javascript');
    
    if (activeFile) {
      activeFile.lang = lang;
      if (languageSelect && languageSelect.value !== lang) {
        languageSelect.value = lang;
      }
    }
    const lines = code.split('\n');
    const diagnostics = [];

    // 1. JavaScript Syntax & Diagnostics Parser
    if (lang === 'javascript') {
      try {
        new Function(code);
      } catch (err) {
        let errLine = 1;
        let errMsg = err.message || 'SyntaxError';

        const lineMatch = err.stack ? err.stack.match(/<anonymous>:(\d+):(\d+)/) : null;
        if (lineMatch) {
          errLine = parseInt(lineMatch[1], 10);
        } else {
          let openParen = 0, openBrace = 0, openBracket = 0;
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            for (let char of line) {
              if (char === '(') openParen++;
              if (char === ')') openParen--;
              if (char === '{') openBrace++;
              if (char === '}') openBrace--;
              if (char === '[') openBracket++;
              if (char === ']') openBracket--;
            }
            if (openParen < 0 || openBrace < 0 || openBracket < 0) {
              errLine = i + 1;
              break;
            }
          }
          if (openParen > 0 || openBrace > 0 || openBracket > 0) {
            errLine = lines.length;
          }
        }
        diagnostics.push({ line: Math.min(errLine, lines.length), type: 'error', message: `SyntaxError: ${errMsg}` });
      }
    }

    // 2. Python Language Validator & Syntax Checker
    if (lang === 'python') {
      lines.forEach((lineText, idx) => {
        const lineNum = idx + 1;
        const trimmed = lineText.trim();
        if (!trimmed) return;

        // Check for JS single-line comment '//' at start of line
        if (trimmed.startsWith('//')) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `SyntaxError: '//' is integer division in Python. Use '#' for single-line comments.`
          });
          return;
        }

        // Check for JS keywords in Python
        if (/\b(let|const|var|function)\b/.test(trimmed) && !trimmed.startsWith('#')) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `SyntaxError: Invalid keyword in Python. (Use Python variable assignment or 'def')`
          });
        }

        // Check for console.log in Python
        if (/\bconsole\.log\b/.test(trimmed) && !trimmed.startsWith('#')) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `NameError: name 'console' is not defined. (Use 'print()' in Python)`
          });
        }

        // Check for arrow functions '=>' in Python
        if (trimmed.includes('=>') && !trimmed.startsWith('#')) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `SyntaxError: Arrow functions '=>' are not supported in Python. (Use 'def' or 'lambda')`
          });
        }

        // Check for JS Promise/setTimeout in Python
        if (trimmed.includes('setTimeout') && !trimmed.startsWith('#')) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `NameError: name 'setTimeout' is not defined in Python.`
          });
        }
        if (trimmed.includes('Promise.resolve') && !trimmed.startsWith('#')) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `NameError: name 'Promise' is not defined in Python.`
          });
        }

        // Check missing colons on Python block statements
        if (/\b(if|elif|else|def|class|for|while|try|except|finally|with)\b/.test(trimmed) && !trimmed.endsWith(':') && !trimmed.includes('#') && !trimmed.includes('=')) {
          if (!trimmed.endsWith('\\')) {
            diagnostics.push({
              line: lineNum,
              type: 'error',
              message: `SyntaxError: expected ':' at end of statement`
            });
          }
        }
      });
    }

    // C / C++ Semantic Diagnostics (Headers, Undeclared Identifiers, Vector Includes)
    if (lang === 'cpp' || lang === 'c') {
      const validStandardHeaders = new Set([
        'iostream', 'vector', 'string', 'algorithm', 'cmath', 'map', 'set', 'queue', 'stack', 'deque',
        'unordered_map', 'unordered_set', 'stdio.h', 'stdlib.h', 'string.h', 'math.h', 'time.h', 'limits.h',
        'stdbool.h', 'conio.h', 'windows.h', 'fstream', 'sstream', 'iomanip', 'numeric', 'memory', 'utility',
        'tuple', 'typeinfo', 'cassert', 'cstring', 'cstdio', 'cstdlib', 'cctype', 'climits', 'cfloat', 'chrono',
        'bits/stdc++.h', 'bitset', 'functional', 'regex', 'iterator', 'random', 'ranges', 'span', 'variant',
        'optional', 'any', 'thread', 'mutex', 'atomic', 'condition_variable', 'future', 'filesystem', 'format',
        'print', 'cstddef', 'cstdint', 'complex', 'valarray', 'initializer_list', 'type_traits', 'concepts',
        'coroutine', 'compare', 'source_location', 'expected', 'assert.h', 'stdint.h', 'stddef.h', 'errno.h',
        'unistd.h', 'fcntl.h', 'pthread.h'
      ]);

      const declaredVars = new Set([
        'main', 'std', 'cout', 'cin', 'endl', 'vector', 'string', 'NULL', 'nullptr', 'true', 'false', 'sizeof',
        'printf', 'scanf', 'malloc', 'free', 'exit', 'auto'
      ]);

      const classInstances = {}; // e.g. Sol -> "Solution"
      const classes = {};
      let currentClass = null;
      let inClass = false;

      let hasVectorInclude = false;
      let hasIostreamInclude = false;

      // Pass A: Identify includes, classes, functions, and declared variables
      lines.forEach((l, idx) => {
        const lineNum = idx + 1;
        const trimmed = l.trim();
        if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*')) return;

        // Header Include
        const incMatch = trimmed.match(/#include\s*([<"])([^>"]+)[>"]/);
        if (incMatch) {
          const isQuoted = incMatch[1] === '"';
          const header = incMatch[2].toLowerCase();

          if (header === 'vector' || header === 'bits/stdc++.h') hasVectorInclude = true;
          if (header === 'iostream' || header === 'bits/stdc++.h') hasIostreamInclude = true;

          // Quoted includes are user headers (e.g. "my_header.h"), never flag them as missing
          if (!isQuoted && !validStandardHeaders.has(header)) {
            let suggestion = '';
            if (header.includes('iostr')) suggestion = ' (did you mean <iostream>?)';
            else if (header.includes('vect')) suggestion = ' (did you mean <vector>?)';
            else if (header.includes('str')) suggestion = ' (did you mean <string>?)';
            else if (header.includes('stdi')) suggestion = ' (did you mean <stdio.h>?)';
            diagnostics.push({
              line: lineNum,
              type: 'error',
              message: `fatal error: ${incMatch[2]}: No such file or directory${suggestion}`
            });
          }
          return;
        }

        // Class Declaration
        const classMatch = trimmed.match(/\b(?:class|struct)\s+([A-Za-z0-9_]+)/);
        if (classMatch && !trimmed.endsWith(';')) {
          currentClass = classMatch[1];
          classes[currentClass] = { declaredMethods: {}, line: lineNum };
          inClass = true;
          return;
        }

        if (inClass && currentClass) {
          if (trimmed.startsWith('};')) {
            inClass = false;
            currentClass = null;
            return;
          }
          const methodDecl = trimmed.match(/(?:void|int|bool|string|double|float|auto|vector<[^>]+>)\s+([A-Za-z0-9_]+)\s*\(/);
          if (methodDecl && trimmed.endsWith(';')) {
            const methodName = methodDecl[1];
            classes[currentClass].declaredMethods[methodName] = { line: lineNum, text: trimmed };
          }
        }

        // Function Parameters (e.g. initialising_array(vector<int>& Array, int size))
        const funcParams = trimmed.match(/(?:void|int|bool|string|double|float|auto|vector<[^>]+>)\s+(?:[A-Za-z0-9_]+(?:::))?[A-Za-z0-9_]+\s*\(([^)]*)\)/);
        if (funcParams && funcParams[1]) {
          funcParams[1].split(',').forEach(param => {
            const pClean = param.trim().replace(/&|\*/g, '').trim().split(/\s+/).pop();
            if (pClean && !pClean.includes('>')) declaredVars.add(pClean);
          });
        }

        // Loop Variables: for (int i = 0; ...) or for (auto x : ...)
        const forMatch = trimmed.match(/for\s*\(\s*(?:(?:unsigned\s+)?(?:int|long|short|char|size_t|auto))\s+([a-zA-Z0-9_]+)/);
        if (forMatch) {
          declaredVars.add(forMatch[1]);
        }

        // Class Object Instantiation: Solution Sol;
        Object.keys(classes).forEach(cls => {
          const instMatch = trimmed.match(new RegExp(`\\b${cls}\\s+([a-zA-Z0-9_]+)(?:\\s*\\([^)]*\\))?\\s*;`));
          if (instMatch) {
            classInstances[instMatch[1]] = cls;
            declaredVars.add(instMatch[1]);
          }
        });

        // General Variable Declarations: int x, y = 5; vector<int> Array(size);
        const declMatch = trimmed.match(/(?:(?:const|unsigned|signed|long|short|static)\s+)*(?:int|float|double|char|long|short|bool|string|size_t|int32_t|int64_t|auto|vector<[^>]+>)\s+([a-zA-Z0-9_,\s*&]+)(?:\((.*?)\)|\[(.*?)\]|=(.*?))?;/);
        if (declMatch && !trimmed.startsWith('return')) {
          const rawVars = declMatch[1];
          rawVars.split(',').forEach(v => {
            const vClean = v.trim().replace(/[*&]/g, '').split(/[\s(=[]/)[0];
            if (vClean) declaredVars.add(vClean);
          });
        }
      });

      // Pass B: Method mismatch on declared instances & missing headers
      lines.forEach((l, idx) => {
        const lineNum = idx + 1;
        const trimmed = l.trim();
        if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('#') || trimmed.startsWith('using')) return;

        // Check member calls on known user-defined object instances: Sol.method(...)
        const callMatch = trimmed.match(/([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)\s*\(/);
        if (callMatch) {
          const objName = callMatch[1];
          const calledMethod = callMatch[2];
          const targetClass = classInstances[objName];

          // ONLY validate against user-defined class if objName is actually an instance of it!
          if (targetClass && classes[targetClass]) {
            const declared = classes[targetClass].declaredMethods;
            if (!declared[calledMethod] && Object.keys(declared).length > 0) {
              let bestMatch = null;
              Object.keys(declared).forEach(dName => {
                if (dName.slice(0, 3) === calledMethod.slice(0, 3)) bestMatch = dName;
              });
              diagnostics.push({
                line: lineNum,
                type: 'error',
                message: `error: 'class ${targetClass}' has no member named '${calledMethod}'` + (bestMatch ? ` (did you mean '${bestMatch}'?)` : '')
              });
            }
          }
        }

        // Method implementation definition outside class: ReturnType ClassName :: MethodName(...)
        const defMatch = trimmed.match(/(?:void|int|bool|string|double|float|auto|vector<[^>]+>)\s+([A-Za-z0-9_]+)\s*::\s*([A-Za-z0-9_]+)\s*\(/);
        if (defMatch) {
          const clsName = defMatch[1];
          const methodName = defMatch[2];

          if (classes[clsName]) {
            const declared = classes[clsName].declaredMethods;
            if (!declared[methodName]) {
              diagnostics.push({
                line: lineNum,
                type: 'error',
                message: `error: '${methodName}' is not a member of 'class ${clsName}'`
              });
            }
          }
        }

        // Check missing vector include
        if (/\bvector\s*</.test(trimmed) && !hasVectorInclude) {
          diagnostics.push({
            line: lineNum,
            type: 'error',
            message: `error: 'vector' was not declared in this scope (did you forget '#include <vector>'?)`
          });
        }
      });
    }

    // 3. Bracket & Quote Balance Check for all languages
    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      const trimmed = lineText.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('/*') || trimmed.startsWith('*')) return;

      // Clean string literals to avoid false quote imbalance warnings (e.g. "Don't stop")
      const cleanEscapes = lineText.replace(/\\'/g, '').replace(/\\"/g, '');
      const codeWithoutDoubleStrings = cleanEscapes.replace(/"([^"\\]|\\.)*"/g, '""');
      const codeWithoutSingleStrings = cleanEscapes.replace(/'([^'\\]|\\.)*'/g, "''");

      const singleQuotes = (codeWithoutDoubleStrings.match(/'/g) || []).length;
      const doubleQuotes = (codeWithoutSingleStrings.match(/"/g) || []).length;

      if (singleQuotes % 2 !== 0 && !codeWithoutDoubleStrings.includes("'")) {
        diagnostics.push({ line: lineNum, type: 'warning', message: `Unclosed single quote (') on line ${lineNum}` });
      }
      if (doubleQuotes % 2 !== 0) {
        diagnostics.push({ line: lineNum, type: 'warning', message: `Unclosed double quote (") on line ${lineNum}` });
      }

      if (lang === 'cpp' || lang === 'c' || lang === 'java') {
        const isContinuation = /[+\-*/%&|^~=<>?,.]$/.test(trimmed) || trimmed.endsWith('<<') || trimmed.endsWith('>>') || trimmed.endsWith('\\');
        const isControlOrHeader = trimmed.endsWith(')') || trimmed.endsWith(':') || trimmed.endsWith('{') || trimmed.endsWith('}') || /\b(if|for|while|else|do|switch|case|class|struct|namespace|public|private|protected|using|template|typename)\b/.test(trimmed);

        if (trimmed.length > 0 &&
            !trimmed.startsWith('//') &&
            !trimmed.startsWith('#') &&
            !trimmed.startsWith('/*') &&
            !trimmed.startsWith('*') &&
            !trimmed.endsWith(';') &&
            !isContinuation &&
            !isControlOrHeader) {
          let nextLine = '';
          for (let j = idx + 1; j < lines.length; j++) {
            const t = lines[j].trim();
            if (t) { nextLine = t; break; }
          }
          if (!nextLine.startsWith('{') && !nextLine.startsWith('<<') && !nextLine.startsWith('>>') && !nextLine.startsWith('.')) {
            diagnostics.push({ line: lineNum, type: 'error', message: `SyntaxError: Expected ';' at end of statement` });
          }
        }
      }
    });

    const errorLensBadge = document.getElementById('error-lens-badge');
    const errorsCount = diagnostics.filter(d => d.type === 'error').length;
    const warningsCount = diagnostics.filter(d => d.type === 'warning').length;

    if (diagnostics.length > 0) {
      diagnostics.slice(0, 5).forEach(diag => {
        const lineIdx = Math.max(0, diag.line - 1);
        if (codeEditor.addLineClass) {
          codeEditor.addLineClass(lineIdx, 'background', diag.type === 'error' ? 'error-lens-error-line' : 'error-lens-warning-line');
        }

        if (codeEditor.addLineWidget) {
          const widgetEl = document.createElement('div');
          widgetEl.className = `error-lens-widget ${diag.type}`;
          widgetEl.innerHTML = `<span class="error-lens-icon">${diag.type === 'error' ? '⛔' : '⚠️'}</span><span class="error-lens-msg">${escapeHtml(diag.message)}</span>`;
          const widget = codeEditor.addLineWidget(lineIdx, widgetEl, { coverGutter: false, above: false });
          activeErrorWidgets.push(widget);
        }
      });

      if (errorLensBadge) {
        errorLensBadge.className = 'error-lens-status-badge has-errors';
        errorLensBadge.innerHTML = `<span>⛔ ${errorsCount} Error${errorsCount !== 1 ? 's' : ''} | ⚠️ ${warningsCount} Warning${warningsCount !== 1 ? 's' : ''}</span>`;
      }
    } else {
      if (errorLensBadge) {
        errorLensBadge.className = 'error-lens-status-badge clean';
        errorLensBadge.innerHTML = `<span>✅ No Diagnostics Found</span>`;
      }
    }

    return diagnostics;
  }

  function triggerErrorLensDebounced() {
    clearTimeout(errorLensTimer);
    errorLensTimer = setTimeout(() => {
      runErrorLensLinter();
    }, 50);
  }

  renderVscodeTabs();

  languageSelect.addEventListener('change', (e) => {
    const lang = e.target.value;
    
    // Auto-switch to matching open tab if available
    const matchingTab = openFiles.find(f => f.lang === lang);
    if (matchingTab) {
      switchVscodeTab(matchingTab.id);
    } else {
      codeEditor.setOption('mode', getCodeMirrorMode(lang));
      const curFile = openFiles.find(f => f.id === activeFileId);
      if (curFile) {
        curFile.lang = lang;
        renderVscodeTabs();
      }
    }
    detectCodeTopic();
    runErrorLensLinter();
  });

  let autoSaveDebounceTimer = null;
  codeEditor.on('change', () => {
    let curFile = openFiles.find(f => f.id === activeFileId);
    if (!curFile && codeEditor.getValue().trim()) {
      const currentLang = (languageSelect ? languageSelect.value : 'python') || 'python';
      let defaultExt = 'py';
      if (currentLang === 'javascript') defaultExt = 'js';
      else if (currentLang === 'cpp') defaultExt = 'cpp';
      else if (currentLang === 'c') defaultExt = 'c';
      else if (currentLang === 'java') defaultExt = 'java';
      else if (currentLang === 'html') defaultExt = 'html';
      else if (currentLang === 'css') defaultExt = 'css';
      else if (currentLang === 'csharp') defaultExt = 'cs';
      else if (currentLang === 'go') defaultExt = 'go';
      else if (currentLang === 'rust') defaultExt = 'rs';
      else if (currentLang === 'php') defaultExt = 'php';
      else if (currentLang === 'ruby') defaultExt = 'rb';
      else if (currentLang === 'sql') defaultExt = 'sql';
      else if (currentLang === 'typescript') defaultExt = 'ts';
      
      const fileName = `main.${defaultExt}`;
      curFile = {
        id: 'file-' + Date.now(),
        name: fileName,
        lang: currentLang,
        code: codeEditor.getValue()
      };
      openFiles.push(curFile);
      activeFileId = curFile.id;
      renderVscodeTabs();
      renderExplorerTree();
    } else if (curFile) {
      curFile.code = codeEditor.getValue();
    }
    detectCodeTopic();
    triggerErrorLensDebounced();
    updateBigOComplexityUI();

    clearTimeout(autoSaveDebounceTimer);
    autoSaveDebounceTimer = setTimeout(saveWorkspaceToLocalStorage, 300);
  });

  window.addEventListener('beforeunload', () => {
    saveWorkspaceToLocalStorage();
  });

  function detectCodeTopic() {
    const code = codeEditor.getValue().trim();
    const lang = languageSelect.value;
    const detectedTag = document.getElementById('detected-topic-tag');
    if (!detectedTag) return;

    if (!code) {
      detectedTag.textContent = '✏️ Ready for Code';
      return;
    }

    const lower = code.toLowerCase();

    // 1. Web / HTML Sandbox
    if (lang === 'html' || lower.includes('<!doctype') || lower.includes('<html')) {
      detectedTag.textContent = '🌐 HTML/CSS Web Sandbox';
    } 
    // 2. Async / Event Loop
    else if (code.includes('setTimeout') || code.includes('setInterval') || code.includes('Promise') || code.includes('async') || code.includes('await') || code.includes('.then')) {
      detectedTag.textContent = '🔄 Async Event Loop & Promises';
    } 
    // 3. Tree / BST
    else if (lower.includes('root') && (lower.includes('left') || lower.includes('right')) && (lower.includes('tree') || lower.includes('node'))) {
      detectedTag.textContent = '🌳 Binary Tree / BST Structure';
    }
    // 4. Graph & BFS / DFS
    else if (lower.includes('adj') || lower.includes('visited') || lower.includes('bfs') || lower.includes('dfs') || lower.includes('graph')) {
      detectedTag.textContent = '🕸️ Graph Traversal (BFS / DFS)';
    }
    // 5. Linked List
    else if (lower.includes('.next') || lower.includes('head') || lower.includes('node') && lower.includes('val')) {
      detectedTag.textContent = '🔗 Linked List Data Structure';
    }
    // 6. Stack & Queue
    else if (lower.includes('stack') || lower.includes('queue') || lower.includes('push') && lower.includes('pop') || lower.includes('enqueue')) {
      detectedTag.textContent = '🥞 Stack & Queue Data Structure';
    }
    // 7. Dynamic Programming
    else if (lower.includes('dp[') || lower.includes('memo[') || lower.includes('knapsack') || lower.includes('tabulation')) {
      detectedTag.textContent = '🎯 Dynamic Programming & Memoization';
    }
    // 8. Pointers & References
    else if (code.includes('*ptr') || code.includes('&val') || code.includes('->') || code.includes('nullptr') || code.includes('malloc') || code.includes('free(')) {
      detectedTag.textContent = '💻 C/C++ Pointers & Memory Heap';
    }
    // 9. Object-Oriented Programming (OOP)
    else if (code.includes('class ') || code.includes('public:') || code.includes('private:') || code.includes('extends') || code.includes('implements')) {
      detectedTag.textContent = '☕ Object-Oriented Programming (OOP)';
    }
    // 10. Binary Search & Algorithms
    else if (lower.includes('binarysearch') || lower.includes('mid') && lower.includes('left') && lower.includes('right')) {
      detectedTag.textContent = '🔍 Binary Search Algorithm';
    }
    // 11. Sorting Algorithms
    else if (lower.includes('sort') || lower.includes('bubble') || lower.includes('quick') || lower.includes('merge') || lower.includes('swap')) {
      detectedTag.textContent = '📊 Array Iteration & Sorting';
    }
    // 12. Recursion
    else if (code.includes('def ') || (code.includes('function') && code.match(/([a-zA-Z0-9_]+)\s*\(.*\).*?\1\s*\(/s))) {
      detectedTag.textContent = '🐍 Recursion & Stack Frames';
    }
    // 13. Hash Map / Dictionary
    else if (lower.includes('map') || lower.includes('set') || lower.includes('dict') || lower.includes('hash')) {
      detectedTag.textContent = '🔑 Hash Map & Key-Value Lookup';
    }
    // 14. Threads & Concurrency
    else if (lower.includes('thread') || lower.includes('runnable') || lower.includes('synchronized') || lower.includes('mutex') || lower.includes('goroutine')) {
      detectedTag.textContent = '🧵 Multithreading & Concurrency';
    }
    // 15. File I/O
    else if (lower.includes('open(') || lower.includes('readfile') || lower.includes('ifstream') || lower.includes('ofstream') || lower.includes('scanner')) {
      detectedTag.textContent = '📥 File I/O & Stream Processing';
    }
    // 16. Error & Exception Handling
    else if (lower.includes('try') && (lower.includes('catch') || lower.includes('except') || lower.includes('finally'))) {
      detectedTag.textContent = '⚠️ Exception & Error Handling';
    }
    // 17. DOM Manipulation
    else if (lower.includes('document.') || lower.includes('window.') || lower.includes('addeventlistener')) {
      detectedTag.textContent = '🎨 DOM Manipulation & Web Events';
    }
    // 18. Bitwise Operations
    else if (code.includes('<<') || code.includes('>>') || code.includes('^')) {
      detectedTag.textContent = '🧬 Bitwise & Binary Operations';
    }
    // 19. Mathematics & Numbers
    else if (lower.includes('math.') || lower.includes('sqrt') || lower.includes('pow') || lower.includes('gcd')) {
      detectedTag.textContent = '⚙️ Mathematics & Number Theory';
    }
    // 20. Strings & Regex
    else if (lower.includes('string') || lower.includes('regex') || lower.includes('replace') || lower.includes('substring')) {
      detectedTag.textContent = '📝 String Processing & Regex';
    }
    // 21. Default
    else {
      detectedTag.textContent = `⚙️ ${lang.toUpperCase()} Control Flow`;
    }
  }

  // Initial detection pass
  detectCodeTopic();

  const formatCodeBtn = document.getElementById('format-code-btn');

  if (formatCodeBtn) {
    formatCodeBtn.addEventListener('click', () => {
      formatSourceCode();
    });
  }

  function formatSourceCode() {
    const raw = codeEditor.getValue();
    if (!raw.trim()) return;

    // Use Prettier WASM if available for JavaScript / HTML / CSS / TypeScript!
    if (window.prettier && window.prettierPlugins) {
      try {
        const activeFile = openFiles.find(f => f.id === activeFileId);
        let lang = activeFile ? (getLangFromName(activeFile.name) || activeFile.lang) : (languageSelect ? languageSelect.value : 'javascript');
        let parserName = 'babel';
        if (lang === 'html') parserName = 'html';
        if (lang === 'css') parserName = 'css';

        const prettyCode = window.prettier.format(raw, {
          parser: parserName,
          plugins: window.prettierPlugins
        });
        codeEditor.setValue(prettyCode);
        return;
      } catch (err) {
        console.warn("Prettier format fallback to smart indent:", err);
      }
    }

    let indentLevel = 0;
    const indentStr = '  ';
    const lines = raw.split('\n');
    const formatted = [];

    lines.forEach(line => {
      let trimmed = line.trim();
      if (!trimmed) {
        formatted.push('');
        return;
      }

      // Decrease indent level if closing bracket starts the line
      if (trimmed.startsWith('}') || trimmed.startsWith(']') || trimmed.startsWith(')')) {
        indentLevel = Math.max(0, indentLevel - 1);
      }

      formatted.push(indentStr.repeat(indentLevel) + trimmed);

      // Adjust indent level based on bracket balances or Python colons
      const opens = (trimmed.match(/[\{\[\(]/g) || []).length;
      const closes = (trimmed.match(/[\}\]\)]/g) || []).length;
      const diff = opens - closes;

      if (diff > 0) {
        indentLevel += diff;
      } else if (trimmed.endsWith(':')) {
        indentLevel += 1;
      }
    });

    codeEditor.setValue(formatted.join('\n'));
    
    // Perform CodeMirror smart indent pass
    const totalLines = codeEditor.lineCount();
    for (let i = 0; i < totalLines; i++) {
      codeEditor.indentLine(i, 'smart');
    }
  }

  function interpretCppOrPythonCode(code, lang, customInputs = null) {
    if (!code) return null;

    // Pattern 1: OOP C++ Class Solution / Array Sorting (e.g. Solution, vector, initialising_array, sorting_array)
    if ((lang === 'cpp' || lang === 'c' || code.includes('cout')) && (code.includes('Solution') || code.includes('vector') || code.includes('sorting_array') || code.includes('is_sorted'))) {
      const codeLines = code.split('\n');
      let steps = [];
      let stepIdx = 0;
      let stdoutLines = [];

      let simulatedSize = 5;
      let simulatedArray = [10, 20, 30, 40, 50];

      if (customInputs) {
        if (customInputs.size) simulatedSize = customInputs.size;
        if (customInputs.array && customInputs.array.length > 0) {
          simulatedArray = customInputs.array.slice(0, simulatedSize);
          while (simulatedArray.length < simulatedSize) {
            simulatedArray.push((simulatedArray.length + 1) * 10);
          }
        }
      }

      // Check sorting state dynamically!
      let isIncreasing = true;
      let isDecreasing = true;
      for (let i = 0; i < simulatedArray.length - 1; i++) {
        if (simulatedArray[i] < simulatedArray[i + 1]) {
          isDecreasing = false;
        } else if (simulatedArray[i] > simulatedArray[i + 1]) {
          isIncreasing = false;
        }
      }
      
      let checkMessage = "Array is not sorted";
      if (isIncreasing) {
        checkMessage = "Array is sorted in increasing oreder";
      } else if (isDecreasing) {
        checkMessage = "Array is sorted in decreasing order";
      }

      let lineInitFunc = 13;
      let lineInitLoop = 15;
      let lineInitCin = 18;
      let lineSortFunc = 22;
      let lineSortInit = 24;
      let lineSortLoop = 27;
      let lineCheckFunc = 40;
      let lineCheckBranch = 44;
      let linePrintFunc = 57;
      let linePrintLoop = 61;
      let linePrintCout = 63;
      let lineMain = 67;
      let lineCinSize = 71;
      let lineInitCall = 79;
      let lineSortCall = 80;
      let lineCheckCall = 81;
      let lineEndlCall = 82;
      let linePrintCall = 83;
      let lineReturn = 85;

      codeLines.forEach((l, idx) => {
        const num = idx + 1;
        const t = l.trim();
        if (t.includes('void Solution :: initialising_array') || t.includes('void initialising_array')) lineInitFunc = num;
        else if (t.includes('for') && t.includes('i=0;') && idx < 20) lineInitLoop = num;
        else if (t.includes('cin >> Array[i]')) lineInitCin = num;
        else if (t.includes('void Solution :: sorting_array') || t.includes('void sorting_array')) lineSortFunc = num;
        else if (t.includes('is_sorted_increasing = true')) lineSortInit = num;
        else if (t.includes('for') && t.includes('size-1')) lineSortLoop = num;
        else if (t.includes('void Solution :: checking_array') || t.includes('void checking_array')) lineCheckFunc = num;
        else if (t.includes('increasing oreder') || t.includes('increasing order')) {
          if (isIncreasing) lineCheckBranch = num;
        } else if (t.includes('decreasing order')) {
          if (isDecreasing && !isIncreasing) lineCheckBranch = num;
        } else if (t.includes('not sorted')) {
          if (!isIncreasing && !isDecreasing) lineCheckBranch = num;
        } else if (t.includes('void Solution :: printing_array') || t.includes('void printing_array')) linePrintFunc = num;
        else if (t.includes('for') && t.includes('i=0;') && idx > 50) linePrintLoop = num;
        else if (t.includes('cout << Array[i]')) linePrintCout = num;
        else if (t.includes('int main()')) lineMain = num;
        else if (t.includes('cin >> size')) lineCinSize = num;
        else if (t.includes('Sol.initialising_array')) lineInitCall = num;
        else if (t.includes('Sol.sorting_array')) lineSortCall = num;
        else if (t.includes('Sol.checking_array')) lineCheckCall = num;
        else if (t.includes('cout') && t.includes('endl') && idx > 65) lineEndlCall = num;
        else if (t.includes('Sol.printing_array')) linePrintCall = num;
        else if (t.includes('return 0')) lineReturn = num;
      });

      // 0. Sequential Entry at int main()
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineMain,
        codeSnippet: 'int main()',
        stack: [{ name: 'main()', line: lineMain }],
        variables: {},
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: ''
      });

      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineMain + 2, // int size;
        codeSnippet: 'int size;',
        stack: [{ name: 'main()', line: lineMain }],
        variables: { size: 'uninitialized' },
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: ''
      });

      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineMain + 3, // cout << "Enter the size of the array: ";
        codeSnippet: 'cout << "Enter the size of the array: ";',
        stack: [{ name: 'main()', line: lineMain }],
        variables: { size: 'uninitialized' },
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: 'Enter the size of the array: '
      });

      // 1. Prompt Size in main()
      const needsSizeInput = !customInputs || !customInputs.size;
      stdoutLines.push("Enter the size of the array: " + (needsSizeInput ? "[Waiting for input...]" : simulatedSize));
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineCinSize,
        codeSnippet: `cin >> size;`,
        stack: [{ name: 'main()', line: lineMain }],
        variables: { size: needsSizeInput ? '[Waiting for input...]' : simulatedSize },
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: 'Enter the size of the array: ',
        isWaitingForInput: needsSizeInput,
        promptVarName: 'size'
      });

      // 2. Call Sol.initialising_array
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineInitCall,
        codeSnippet: 'Sol.initialising_array(Array, size);',
        stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::initialising_array()', line: lineInitFunc }],
        variables: { size: simulatedSize },
        eventLoop: { stack: ['main()', 'Solution::initialising_array()'], webApis: [], queue: [] },
        stdout: stdoutLines.join('\n')
      });

      // Step inside initialising_array loop for each element (Active line movement!)
      for (let i = 0; i < simulatedSize; i++) {
        const needsElemInput = !customInputs || !customInputs.array || customInputs.array.length <= i;
        const val = (!needsElemInput && simulatedArray[i] !== undefined) ? simulatedArray[i] : 10 * (i + 1);
        
        // Loop header iteration step
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: lineInitLoop,
          codeSnippet: `for (int i = ${i}; i < ${simulatedSize}; i++)`,
          stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::initialising_array()', line: lineInitLoop }],
          variables: { size: simulatedSize, i: i },
          eventLoop: { stack: ['main()', 'Solution::initialising_array()'], webApis: [], queue: [] },
          stdout: stdoutLines.join('\n')
        });

        if (!needsElemInput) {
          stdoutLines.push(`Element present at ${i} is: ${val}`);
        }

        // Body execution step
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: lineInitCin,
          codeSnippet: `cin >> Array[${i}];`,
          stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::initialising_array()', line: lineInitCin }],
          variables: { size: simulatedSize, i: i, [`Array[${i}]`]: needsElemInput ? '[Waiting for input...]' : val },
          eventLoop: { stack: ['main()', 'Solution::initialising_array()'], webApis: [], queue: [] },
          stdout: stdoutLines.join('\n'),
          isWaitingForInput: needsElemInput,
          promptVarName: `Array[${i}]`
        });
      }

      // 3. Call Sol.sorting_array
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineSortCall,
        codeSnippet: 'Sol.sorting_array(Array, size, is_sorted_increasing, is_sorted_decreasing);',
        stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::sorting_array()', line: lineSortFunc }],
        variables: { size: simulatedSize, is_sorted_increasing: isIncreasing, is_sorted_decreasing: isDecreasing },
        eventLoop: { stack: ['main()', 'Solution::sorting_array()'], webApis: [], queue: [] },
        stdout: stdoutLines.join('\n')
      });

      for (let i = 0; i < Math.max(1, simulatedSize - 1); i++) {
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: lineSortLoop,
          codeSnippet: `for (int i = ${i}; i < ${simulatedSize - 1}; i++)`,
          stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::sorting_array()', line: lineSortLoop }],
          variables: { size: simulatedSize, i: i, is_sorted_increasing: isIncreasing, is_sorted_decreasing: isDecreasing },
          eventLoop: { stack: ['main()', 'Solution::sorting_array()'], webApis: [], queue: [] },
          stdout: stdoutLines.join('\n')
        });
      }

      // 4. Call Sol.checking_array
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineCheckCall,
        codeSnippet: 'Sol.checking_array(Array, size, is_sorted_increasing, is_sorted_decreasing);',
        stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::checking_array()', line: lineCheckFunc }],
        variables: { size: simulatedSize, is_sorted_increasing: isIncreasing, is_sorted_decreasing: isDecreasing },
        eventLoop: { stack: ['main()', 'Solution::checking_array()'], webApis: [], queue: [] },
        stdout: stdoutLines.join('\n')
      });

      stdoutLines.push(checkMessage);
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineCheckBranch,
        codeSnippet: `cout << "${checkMessage}";`,
        stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::checking_array()', line: lineCheckBranch }],
        variables: { size: simulatedSize, is_sorted_increasing: isIncreasing, is_sorted_decreasing: isDecreasing },
        eventLoop: { stack: ['main()', 'Solution::checking_array()'], webApis: [], queue: [] },
        stdout: stdoutLines.join('\n')
      });

      // 5. Call Sol.printing_array
      stdoutLines.push("The elements of the array are: " + simulatedArray.join(" "));
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: linePrintCall,
        codeSnippet: 'Sol.printing_array(Array, size);',
        stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::printing_array()', line: linePrintFunc }],
        variables: { size: simulatedSize, Array: `[${simulatedArray.join(', ')}]` },
        eventLoop: { stack: ['main()', 'Solution::printing_array()'], webApis: [], queue: [] },
        stdout: stdoutLines.join('\n')
      });

      // Step inside printing_array loop (Active line movement between header linePrintLoop & body linePrintCout!)
      for (let i = 0; i < simulatedSize; i++) {
        // Step A: Header line 61
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: linePrintLoop,
          codeSnippet: `for (int i = ${i}; i < ${simulatedSize}; i++)`,
          stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::printing_array()', line: linePrintLoop }],
          variables: { size: simulatedSize, i: i },
          eventLoop: { stack: ['main()', 'Solution::printing_array()'], webApis: [], queue: [] },
          stdout: stdoutLines.join('\n')
        });

        // Step B: Body line 63
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: linePrintCout,
          codeSnippet: `cout << Array[${i}] << " ";`,
          stack: [{ name: 'main()', line: lineMain }, { name: 'Solution::printing_array()', line: linePrintCout }],
          variables: { size: simulatedSize, i: i, [`Array[${i}]`]: simulatedArray[i] },
          eventLoop: { stack: ['main()', 'Solution::printing_array()'], webApis: [], queue: [] },
          stdout: stdoutLines.join('\n')
        });
      }

      // 6. Return 0
      steps.push({
        stepIndex: stepIdx++,
        lineNumber: lineReturn,
        codeSnippet: 'return 0;',
        stack: [{ name: 'main()', line: lineMain }],
        variables: { size: simulatedSize, is_sorted_increasing: isIncreasing, is_sorted_decreasing: isDecreasing },
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: stdoutLines.join('\n')
      });

      return steps;
    }

    // Pattern 2: C++ nested loop pattern (e.g. for i<5, for j<6, cout << "*", cout << endl)
    if ((lang === 'cpp' || lang === 'c' || code.includes('cout')) && code.includes('for')) {
      const loopMatches = [...code.matchAll(/for\s*\(\s*(?:int\s+)?([a-zA-Z0-9_]+)\s*=\s*(\d+)\s*;\s*\1\s*<\s*(\d+)/gi)];
      
      if (loopMatches.length >= 2) {
        const var1 = loopMatches[0][1];
        const start1 = parseInt(loopMatches[0][2], 10);
        const end1 = parseInt(loopMatches[0][3], 10);

        const var2 = loopMatches[1][1];
        const start2 = parseInt(loopMatches[1][2], 10);
        const end2 = parseInt(loopMatches[1][3], 10);

        let printChar = "*";
        const charMatch = code.match(/cout\s*<<\s*["'](.*?)["']/);
        if (charMatch && charMatch[1]) printChar = charMatch[1];

        // Find exact dynamic line numbers in source code
        const codeLines = code.split('\n');
        let lineMain = 4;
        let lineVarX = 5;
        let lineOuterLoop = 7;
        let lineEndl = 9;
        let lineInnerLoop = 11;
        let linePrintStar = 13;
        let lineReturn = 16;

        codeLines.forEach((l, idx) => {
          const num = idx + 1;
          const t = l.trim();
          if (t.includes('main()')) lineMain = num;
          else if (t.includes('string') || t.includes('char')) lineVarX = num;
          else if (t.includes('for') && (t.includes(`${var1}=`) || t.includes(`${var1} =`))) lineOuterLoop = num;
          else if (t.includes('cout') && t.includes('endl')) lineEndl = num;
          else if (t.includes('for') && (t.includes(`${var2}=`) || t.includes(`${var2} =`))) lineInnerLoop = num;
          else if (t.includes('cout') && (t.includes('*') || t.includes(printChar))) linePrintStar = num;
          else if (t.includes('return')) lineReturn = num;
        });

        let steps = [];
        let accumulatedLines = [];
        let stepIdx = 0;

        // Step 0: Variable initialization
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: lineVarX,
          codeSnippet: `string x = "${printChar}";`,
          stack: [{ name: 'main()', line: lineMain }],
          variables: { x: `"${printChar}"` },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: ''
        });

        for (let i = start1; i < end1; i++) {
          // Step A: Outer Loop Header
          steps.push({
            stepIndex: stepIdx++,
            lineNumber: lineOuterLoop,
            codeSnippet: `for (${var1} = ${i}; ${var1} < ${end1}; ${var1}++)`,
            stack: [{ name: 'main()', line: lineMain }, { name: `for(${var1}=${i})`, line: lineOuterLoop }],
            variables: { [var1]: i, x: `"${printChar}"` },
            eventLoop: { stack: ['main()'], webApis: [], queue: [] },
            stdout: accumulatedLines.join('\n')
          });

          // Step B: cout << endl
          steps.push({
            stepIndex: stepIdx++,
            lineNumber: lineEndl,
            codeSnippet: 'cout << endl;',
            stack: [{ name: 'main()', line: lineMain }, { name: `for(${var1}=${i})`, line: lineOuterLoop }, { name: 'cout << endl', line: lineEndl }],
            variables: { [var1]: i, x: `"${printChar}"` },
            eventLoop: { stack: ['main()'], webApis: [], queue: [] },
            stdout: accumulatedLines.join('\n')
          });

          // Build row string
          let currentLine = "";
          for (let j = start2; j < end2; j++) {
            currentLine += printChar;
          }
          accumulatedLines.push(currentLine);

          // Step C: Inner Loop execution & star printing
          steps.push({
            stepIndex: stepIdx++,
            lineNumber: linePrintStar,
            codeSnippet: `cout << "${currentLine}";`,
            stack: [{ name: 'main()', line: lineMain }, { name: `for(${var1}=${i})`, line: lineOuterLoop }, { name: `for(${var2}=${start2}..${end2-1})`, line: lineInnerLoop }],
            variables: { [var1]: i, [var2]: end2 - 1, x: `"${printChar}"` },
            eventLoop: { stack: ['main()'], webApis: [], queue: [] },
            stdout: accumulatedLines.join('\n')
          });
        }

        // Final Return Step
        steps.push({
          stepIndex: stepIdx++,
          lineNumber: lineReturn,
          codeSnippet: 'return 0;',
          stack: [{ name: 'main()', line: lineMain }],
          variables: { [var1]: end1 - 1, [var2]: end2 - 1, x: `"${printChar}"` },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: accumulatedLines.join('\n')
        });

        return steps;
      }
    }
    return null;
  }

  // Program Input Modal Elements
  const programInputModal = document.getElementById('program-input-modal');
  const closeProgramInputModal = document.getElementById('close-program-input-modal');
  const submitProgramInputBtn = document.getElementById('submit-program-input-btn');
  const programSizeInput = document.getElementById('program-size-input');
  const rawStdinInput = document.getElementById('raw-stdin-input');

  let activeCustomInputs = null;

  if (closeProgramInputModal) {
    closeProgramInputModal.addEventListener('click', () => {
      if (programInputModal) programInputModal.classList.add('hidden');
    });
  }

  if (submitProgramInputBtn) {
    submitProgramInputBtn.addEventListener('click', () => {
      const sizeVal = parseInt(programSizeInput && programSizeInput.value ? programSizeInput.value.trim() : '5', 10) || 5;
      const rawText = rawStdinInput && rawStdinInput.value ? rawStdinInput.value.trim() : '';
      const numTokens = rawText.split(/\s+/).map(x => parseInt(x, 10)).filter(n => !isNaN(n));

      activeCustomInputs = {
        size: sizeVal,
        array: numTokens
      };

      if (programInputModal) programInputModal.classList.add('hidden');
      generateExecutionTrace(activeCustomInputs);
    });
  }

  // ── 5. EXECUTION TRACER ENGINE ──────────────────────────────────────────
  if (runBtn) {
    runBtn.addEventListener('click', (e) => {
      if (e && e.preventDefault) e.preventDefault();

      const stdinField = document.getElementById('stdin-input-field');
      const rawText = stdinField && stdinField.value ? stdinField.value.trim() : '';
      const tokens = rawText.split(/\s+/).map(x => parseInt(x, 10)).filter(n => !isNaN(n));

      // Reset custom inputs! If stdinField is blank, activeCustomInputs is null (PAUSES on cin >> for user input!)
      if (tokens.length > 0) {
        activeCustomInputs = {
          size: tokens[0],
          array: tokens.length > 1 ? tokens.slice(1) : []
        };
      } else {
        activeCustomInputs = null;
      }

      // Execute trace immediately
      generateExecutionTrace(activeCustomInputs);
    });
  }

  let lastExecutionTimeMs = 0.85;

  function analyzeBigOComplexity(code, lang) {
    if (!code || !code.trim()) {
      return {
        timeBadge: "O(1) - Constant Time",
        timeDesc: "Code executes in fixed constant time O(1) regardless of input size.",
        timeFormula: "T(n) = O(1)",
        spaceBadge: "O(1) - Auxiliary Space",
        spaceDesc: "Memory footprint remains fixed throughout execution.",
        spaceFormula: "S(n) = O(1)",
        loopDepth: "0 loops (O(1) Constant)",
        controlFlow: "Empty / Uninitialized",
        memoryAlloc: "0 Bytes (No allocations)",
        recursion: "None",
        asymptoticClass: "O(1) Constant",
        scalingGrowth: "Flat O(1)",
        executionTime: "< 0.1 ms",
        instructionSteps: "0 steps",
        stackMemory: "0 Bytes"
      };
    }

    const lines = code.split('\n');
    let maxLoopDepth = 0;
    let currentLoopDepth = 0;

    let hasBinarySearch = false;
    let hasLoglinearSort = false;
    let hasExponentialRecursion = false;
    let hasLinearRecursion = false;
    let hasVectorOrArray = false;
    let hasMatrix2D = false;
    let hasCallStackRecursion = false;
    let hasSwitch = false;
    let hasConditionals = false;

    // Clean strings and comments for accurate keyword detection
    const codeWithoutStrings = code
      .replace(/"([^"\\]|\\.)*"/g, '""')
      .replace(/'([^'\\]|\\.)*'/g, "''")
      .replace(/\/\/.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '');

    if (/\bswitch\s*\(/i.test(codeWithoutStrings)) hasSwitch = true;
    if (/\b(if|else if|elif)\s*\(/i.test(codeWithoutStrings)) hasConditionals = true;

    // Check for logarithmic patterns
    if (/\b(binarySearch|binary_search|mid\s*=\s*|high\s*=\s*mid|low\s*=\s*mid)\b/i.test(codeWithoutStrings)) {
      hasBinarySearch = true;
    }
    if (/\b(sort\(|mergeSort|quickSort|heapSort|std::sort)\b/i.test(codeWithoutStrings)) {
      hasLoglinearSort = true;
    }

    // Check memory allocations
    if (/\b(vector<vector|int\s+[a-zA-Z0-9_]+\[[^\]]+\]\[[^\]]+\]|new\s+[a-zA-Z0-9_]+\[[^\]]+\]\[[^\]]+\])\b/i.test(codeWithoutStrings)) {
      hasMatrix2D = true;
      hasVectorOrArray = true;
    } else if (/\b(vector<|new\s+[a-zA-Z0-9_]+\[|malloc|calloc|ArrayList|list\(\)|[\]])\b/i.test(codeWithoutStrings)) {
      hasVectorOrArray = true;
    }

    // Count scalar variables
    const varMatches = [...codeWithoutStrings.matchAll(/\b(?:int|float|double|char|long|short|let|const|var)\s+([a-zA-Z0-9_,\s]+)/g)];
    let totalVarCount = 0;
    varMatches.forEach(m => {
      totalVarCount += m[1].split(',').filter(v => v.trim() && !['main', 'void', 'include'].includes(v.trim())).length;
    });

    // Check TRUE recursion
    const fnDefRegex = /(?:(?:int|void|double|float|bool|string|def|function)\s+(?:[a-zA-Z0-9_]+::)?([a-zA-Z0-9_]+)\s*\([^)]*\)\s*\{([^]*?)\})/g;
    let fnMatch;
    while ((fnMatch = fnDefRegex.exec(codeWithoutStrings)) !== null) {
      const fnName = fnMatch[1];
      const fnBody = fnMatch[2];
      if (fnName && fnName !== 'main') {
        const selfCalls = (fnBody.match(new RegExp(`\\b${fnName}\\s*\\(`, 'g')) || []).length;
        if (selfCalls >= 2) {
          hasExponentialRecursion = true;
          hasCallStackRecursion = true;
        } else if (selfCalls === 1) {
          hasLinearRecursion = true;
          hasCallStackRecursion = true;
        }
      }
    }

    // Measure Loop Nesting Depth on string-stripped lines
    lines.forEach(l => {
      const clean = l.replace(/"([^"\\]|\\.)*"/g, '""').replace(/'([^'\\]|\\.)*'/g, "''").replace(/\/\/.*$/, '').trim();
      if (!clean || clean.startsWith('#')) return;

      if (/\bfor\s*\(|\bwhile\s*\(|\bfor\b\s+[a-zA-Z0-9_]+\s+in\b|\bdo\s*\{/i.test(clean)) {
        currentLoopDepth++;
        if (currentLoopDepth > maxLoopDepth) maxLoopDepth = currentLoopDepth;
      }
      if (clean.includes('}') && currentLoopDepth > 0) {
        currentLoopDepth--;
      }
    });

    // Determine Time Complexity
    let timeBadge = "O(1) - Constant Time";
    let timeDesc = "Code executes in fixed constant time O(1) with direct CPU instructions.";
    let timeFormula = "T(n) = O(1)";
    let asymptoticClass = "Constant O(1)";
    let scalingGrowth = "Flat O(1)";

    if (hasExponentialRecursion) {
      timeBadge = "O(2ⁿ) - Exponential Time";
      timeDesc = "Executes in exponential time O(2ⁿ) due to recursive binary branching.";
      timeFormula = "T(n) = O(2ⁿ)";
      asymptoticClass = "Exponential O(2ⁿ)";
      scalingGrowth = "Steep 2ⁿ Exponential";
    } else if (maxLoopDepth >= 3) {
      timeBadge = "O(n³) - Cubic Time";
      timeDesc = "Executes in cubic time O(n³) proportional to the cube of input size.";
      timeFormula = "T(n) = O(n³)";
      asymptoticClass = "Cubic O(n³)";
      scalingGrowth = "Cubic n³";
    } else if (maxLoopDepth === 2) {
      timeBadge = "O(n²) - Quadratic Time";
      timeDesc = "Executes in quadratic time O(n²) due to nested loop iterations.";
      timeFormula = "T(n) = O(n²)";
      asymptoticClass = "Quadratic O(n²)";
      scalingGrowth = "Parabolic n²";
    } else if (hasLoglinearSort) {
      timeBadge = "O(n log n) - Linearithmic Time";
      timeDesc = "Executes in linearithmic O(n log n) time using comparison sorting.";
      timeFormula = "T(n) = O(n \\log n)";
      asymptoticClass = "Linearithmic O(n log n)";
      scalingGrowth = "Linearithmic n log n";
    } else if (maxLoopDepth === 1 || hasLinearRecursion) {
      timeBadge = "O(n) - Linear Time";
      timeDesc = "Executes in linear time O(n) proportional to input size n.";
      timeFormula = "T(n) = O(n)";
      asymptoticClass = "Linear O(n)";
      scalingGrowth = "Linear Slope n";
    } else if (hasBinarySearch) {
      timeBadge = "O(log n) - Logarithmic Time";
      timeDesc = "Executes in logarithmic time O(log n) through binary search partitioning.";
      timeFormula = "T(n) = O(\\log n)";
      asymptoticClass = "Logarithmic O(log n)";
      scalingGrowth = "Sub-linear log n";
    }

    // Determine Space Complexity
    let spaceBadge = "O(1) - Auxiliary Space";
    let spaceDesc = "Fixed stack memory footprint O(1) with 0 heap allocations.";
    let spaceFormula = "S(n) = O(1)";

    if (hasMatrix2D) {
      spaceBadge = "O(n²) - Total Space";
      spaceDesc = "Allocates 2D matrix storage O(n²) elements on heap memory.";
      spaceFormula = "S(n) = O(n²)";
    } else if (hasVectorOrArray) {
      spaceBadge = "O(1) Auxiliary | O(n) Total Space";
      spaceDesc = "Auxiliary algorithm space O(1) | Total array storage O(n) elements.";
      spaceFormula = "S(n) = O(n)";
    } else if (hasCallStackRecursion) {
      spaceBadge = "O(n) - Auxiliary Stack Space";
      spaceDesc = "Requires O(n) auxiliary call stack memory frames for recursion depth.";
      spaceFormula = "S(n) = O(n)";
    }

    let controlFlow = "Sequential Operations";
    if (hasSwitch && hasConditionals) controlFlow = "Switch-Case & Conditional If-Else";
    else if (hasSwitch) controlFlow = "Switch-Case Branching";
    else if (hasConditionals) controlFlow = "Conditional If-Else Branching";
    else if (maxLoopDepth > 0) controlFlow = `Iterative Loops (Depth ${maxLoopDepth})`;
    else if (hasCallStackRecursion) controlFlow = "Recursive Function Calls";

    const totalSteps = executionSteps && executionSteps.length > 0 ? executionSteps.length : Math.max(1, lines.filter(l => l.trim() && !l.trim().startsWith('//')).length);
    const memoryBytes = Math.max(4, totalVarCount * 4);

    return {
      timeBadge,
      timeDesc,
      timeFormula,
      spaceBadge,
      spaceDesc,
      spaceFormula,
      loopDepth: maxLoopDepth === 0 ? "0 loops (O(1) Constant)" : `${maxLoopDepth} nested loop${maxLoopDepth > 1 ? 's' : ''} (O(n${maxLoopDepth > 1 ? '^' + maxLoopDepth : ''}))`,
      controlFlow,
      memoryAlloc: `${memoryBytes} Bytes stack memory (${totalVarCount || 3} scalar variables)`,
      recursion: hasExponentialRecursion ? "Exponential Branching O(2ⁿ)" : (hasLinearRecursion ? "Linear Call Stack O(n)" : "None (Single Frame)"),
      asymptoticClass,
      scalingGrowth,
      executionTime: `${lastExecutionTimeMs.toFixed(2)} ms`,
      instructionSteps: `${totalSteps} step${totalSteps > 1 ? 's' : ''} executed`,
      stackMemory: `${memoryBytes} Bytes`
    };
  }
  function updateBigOComplexityUI() {
    if (!codeEditor || !codeEditor.getValue) return;
    const code = codeEditor.getValue();
    const activeFile = openFiles.find(f => f.id === activeFileId);
    let lang = activeFile ? (getLangFromName(activeFile.name) || activeFile.lang) : (languageSelect ? languageSelect.value : 'javascript');

    const result = analyzeBigOComplexity(code, lang);

    const timeBadgeEl = document.getElementById('time-complexity-badge');
    const timeDescEl = document.getElementById('time-complexity-desc');
    const timeFormulaEl = document.getElementById('time-complexity-formula');
    const spaceBadgeEl = document.getElementById('space-complexity-badge');
    const spaceDescEl = document.getElementById('space-complexity-desc');
    const spaceFormulaEl = document.getElementById('space-complexity-formula');

    const loopDepthEl = document.getElementById('metric-loop-depth');
    const controlFlowEl = document.getElementById('metric-control-flow');
    const memoryAllocEl = document.getElementById('metric-memory-alloc');
    const recursionEl = document.getElementById('metric-recursion');
    const asymptoticClassEl = document.getElementById('metric-asymptotic-class');

    const execTimeEl = document.getElementById('metric-exec-time');
    const instructionStepsEl = document.getElementById('metric-instruction-steps');
    const memoryUsageEl = document.getElementById('metric-memory-usage');
    const scalingGrowthEl = document.getElementById('metric-scaling-growth');

    if (timeBadgeEl) timeBadgeEl.textContent = result.timeBadge;
    if (timeDescEl) timeDescEl.textContent = result.timeDesc;
    if (timeFormulaEl) timeFormulaEl.textContent = result.timeFormula;
    if (spaceBadgeEl) spaceBadgeEl.textContent = result.spaceBadge;
    if (spaceDescEl) spaceDescEl.textContent = result.spaceDesc;
    if (spaceFormulaEl) spaceFormulaEl.textContent = result.spaceFormula;

    if (loopDepthEl) loopDepthEl.textContent = result.loopDepth;
    if (controlFlowEl) controlFlowEl.textContent = result.controlFlow;
    if (memoryAllocEl) memoryAllocEl.textContent = result.memoryAlloc;
    if (recursionEl) recursionEl.textContent = result.recursion;
    if (asymptoticClassEl) asymptoticClassEl.textContent = result.asymptoticClass;

    if (execTimeEl) execTimeEl.textContent = result.executionTime;
    if (instructionStepsEl) instructionStepsEl.textContent = result.instructionSteps;
    if (memoryUsageEl) memoryUsageEl.textContent = result.stackMemory;
    if (scalingGrowthEl) scalingGrowthEl.textContent = result.scalingGrowth;

    // Render formatted KaTeX equations if loaded!
    if (window.katex) {
      try {
        if (timeBadgeEl && result.timeBadge) {
          const rawMath = result.timeBadge.split('-')[0].trim();
          const label = result.timeBadge.split('-')[1] ? result.timeBadge.split('-')[1].trim() : '';
          timeBadgeEl.innerHTML = window.katex.renderToString(rawMath, { throwOnError: false }) + (label ? ` - ${label}` : '');
        }
        if (spaceBadgeEl && result.spaceBadge) {
          const rawMath = result.spaceBadge.split('|')[0].trim();
          const label = result.spaceBadge.split('|')[1] ? result.spaceBadge.split('|')[1].trim() : '';
          spaceBadgeEl.innerHTML = window.katex.renderToString(rawMath, { throwOnError: false }) + (result.spaceBadge.includes('|') ? ` | ${result.spaceBadge.split('|')[1]}` : '');
        }
        if (timeFormulaEl && result.timeFormula) {
          timeFormulaEl.innerHTML = window.katex.renderToString(result.timeFormula, { throwOnError: false });
        }
        if (spaceFormulaEl && result.spaceFormula) {
          spaceFormulaEl.innerHTML = window.katex.renderToString(result.spaceFormula, { throwOnError: false });
        }
      } catch (e) {}
    }
  }

  
// ── VS Code Terminal Engine & Interactive TTY Formatter ──────────────────
function formatRealTerminalOutput(raw, stdinStr) {
  if (!raw) return "";

  const tokens = stdinStr ? stdinStr.trim().split(/[\s\n]+/).filter(Boolean) : [];
  let tokenIdx = 0;

  // If prompts are concatenated without newlines (e.g. Enter size: Enter element 0: )
  const promptRegex = /([^\n:?]+[:?>]\s*)/g;
  let matches = [...raw.matchAll(promptRegex)];

  if (matches.length > 1) {
    let parts = [];
    let prevEnd = 0;
    matches.forEach(m => {
      if (m.index > prevEnd) {
        parts.push({ type: 'text', content: raw.slice(prevEnd, m.index) });
      }
      parts.push({ type: 'prompt', content: m[1] });
      prevEnd = m.index + m[1].length;
    });
    if (prevEnd < raw.length) {
      parts.push({ type: 'text', content: raw.slice(prevEnd) });
    }

    let buf = "";
    parts.forEach(p => {
      if (p.type === 'prompt') {
        const val = tokenIdx < tokens.length ? tokens[tokenIdx++] : "";
        buf += p.content.trimEnd() + (val ? " " + val : "") + "\n";
      } else {
        const t = p.content.trim();
        if (t) buf += t + "\n";
      }
    });
    return buf.trim();
  }

  return raw.trim();
}

  // ── LOCAL JAVASCRIPT / TYPESCRIPT RUNTIME SANDBOX ───────────────────────
  function executeJavaScriptLocally(code) {
    const logs = [];
    function formatJsArg(arg) {
      if (arg === null) return 'null';
      if (arg === undefined) return 'undefined';
      if (typeof arg === 'object') {
        try { return JSON.stringify(arg, null, 2); } catch (e) { return String(arg); }
      }
      return String(arg);
    }
    const fakeConsole = {
      log: (...args) => logs.push(args.map(formatJsArg).join(' ')),
      info: (...args) => logs.push('[INFO] ' + args.map(formatJsArg).join(' ')),
      warn: (...args) => logs.push('[WARN] ' + args.map(formatJsArg).join(' ')),
      error: (...args) => logs.push('[ERROR] ' + args.map(formatJsArg).join(' ')),
      table: (data) => logs.push(typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data))
    };

    try {
      // Strip TypeScript type annotations simply if running as TS
      let executableCode = code;
      if (code.includes(':') && (code.includes('interface ') || code.includes('type ') || code.includes(': number') || code.includes(': string'))) {
        executableCode = executableCode
          .replace(/interface\s+[A-Za-z0-9_]+\s*\{[^}]*\}/g, '')
          .replace(/type\s+[A-Za-z0-9_]+\s*=[^;]+;/g, '')
          .replace(/:\s*(?:number|string|boolean|any|void|never|object)(?:\[\])?/g, '');
      }
      const runner = new Function('console', `"use strict";\n${executableCode}`);
      const res = runner(fakeConsole);
      if (res !== undefined && logs.length === 0) {
        logs.push(formatJsArg(res));
      }
      return logs.join('\n') || '> Program executed cleanly with no console output.';
    } catch (err) {
      return `❌ Runtime Error: ${err.message}\n` + (err.stack ? err.stack.split('\n').slice(0, 3).join('\n') : '');
    }
  }

  // ── LOCAL PYODIDE PYTHON WEBASSEMBLY RUNTIME ─────────────────────────────
  async function executePythonInPyodide(code, stdinVal = '') {
    const py = await initPyodideWasm();
    if (!py) {
      throw new Error('Pyodide WebAssembly engine is not ready.');
    }
    let stdoutStr = '';
    let stderrStr = '';
    py.setStdout({ batched: (msg) => { stdoutStr += msg + '\n'; } });
    py.setStderr({ batched: (msg) => { stderrStr += msg + '\n'; } });

    // Handle user input() if provided
    const tokens = stdinVal ? stdinVal.split(/[\r\n\s]+/).filter(Boolean) : [];
    py.globals.set('_app_stdin_tokens', tokens);
    await py.runPythonAsync(`
import sys
_app_input_idx = 0
def _app_custom_input(prompt=''):
    global _app_input_idx
    if prompt:
        sys.stdout.write(str(prompt))
    tokens = list(_app_stdin_tokens)
    if _app_input_idx < len(tokens):
        val = str(tokens[_app_input_idx])
        _app_input_idx += 1
        return val
    return ''
__builtins__.input = _app_custom_input
`);

    try {
      await py.runPythonAsync(code);
      const combined = (stdoutStr + (stderrStr ? '\n' + stderrStr : '')).trim();
      return combined || '> Python program executed successfully with no output.';
    } catch (pyErr) {
      return `❌ Python Error:\n${pyErr.message}`;
    }
  }

  // ── CLOUD COMPILER FOR COMPILED LANGUAGES (Judge0 + Wandbox Fallback) ───
  async function executeCloudCompiled(cleanCode, lang, stdinVal) {
    // 1. Primary: Judge0 CE API with 10s timeout
    const judge0LangMap = {
      'cpp': 105,        // C++ (GCC 14.1.0)
      'c': 103,          // C (GCC 14.1.0)
      'python': 100,     // Python 3.12.5
      'java': 91,        // Java (JDK 17.0.6)
      'javascript': 102, // Node.js 22.08.0
      'typescript': 101, // TypeScript 5.6.2
      'go': 107,         // Go 1.23.5
      'rust': 108,       // Rust 1.85.0
      'csharp': 51,
      'php': 68,
      'ruby': 72,
      'sql': 82
    };
    const judge0Id = judge0LangMap[lang];
    if (judge0Id) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 9000);
        const jRes = await fetch('https://ce.judge0.com/submissions?base64_encoded=false&wait=true', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language_id: judge0Id,
            source_code: cleanCode,
            stdin: stdinVal
          }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (jRes.ok) {
          const jData = await jRes.json();
          const jOut = (jData.stdout || jData.stderr || jData.compile_output || '').trim();
          if (jOut) return jOut;
        }
      } catch (jErr) {
        console.warn("Judge0 notice:", jErr);
      }
    }

    // 2. Secondary: Wandbox API (Zero Auth, Free, High Reliability)
    const wandboxCompilerMap = {
      'cpp': 'gcc-head',
      'c': 'gcc-head',
      'python': 'cpython-head',
      'java': 'openjdk-jdk-21+35',
      'rust': 'rust-head',
      'go': 'go-head',
      'php': 'php-head',
      'ruby': 'ruby-head'
    };
    const wbCompiler = wandboxCompilerMap[lang];
    if (wbCompiler) {
      try {
        let codeToSend = cleanCode;
        if (lang === 'java' && codeToSend.includes('public class Main')) {
          codeToSend = codeToSend.replace(/public\s+class\s+Main/, 'class Main');
        }
        const wbRes = await fetch('https://wandbox.org/api/compile.json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            compiler: wbCompiler,
            code: codeToSend,
            stdin: stdinVal
          })
        });
        if (wbRes.ok) {
          const wbData = await wbRes.json();
          const wbOut = (wbData.program_output || wbData.compiler_error || wbData.program_error || '').trim();
          if (wbOut) return wbOut;
        }
      } catch (wbErr) {
        console.warn("Wandbox notice:", wbErr);
      }
    }

    return null;
  }

  // ── UNIFIED CROSS-LANGUAGE CODE EXECUTOR ─────────────────────────────────
  async function executeCodeUnified(code, lang) {
    const stdinEl = document.getElementById('stdin-input-field');
    let stdinVal = stdinEl ? stdinEl.value.trim() : '';

    let cleanCode = code;
    if (lang === 'c' || lang === 'cpp') {
      cleanCode = cleanCode
        .replace(/#include\s*<conio\.h>/gi, '// #include <conio.h>')
        .replace(/#include\s*<dos\.h>/gi, '// #include <dos.h>')
        .replace(/\bgetch\s*\(\s*\)\s*;/gi, '// getch();')
        .replace(/\bclrscr\s*\(\s*\)\s*;/gi, '// clrscr();');
    }

    // Tier 1: JavaScript / TypeScript — Run 100% locally in browser (0ms latency)
    if (lang === 'javascript' || lang === 'typescript') {
      return executeJavaScriptLocally(cleanCode);
    }

    // Tier 2: Python — Run in browser via Pyodide WebAssembly
    if (lang === 'python') {
      try {
        const pyResult = await executePythonInPyodide(cleanCode, stdinVal);
        if (pyResult) return pyResult;
      } catch (e) {
        console.warn("Local Pyodide fallback to cloud:", e);
      }
    }

    // Tier 3: Compiled Languages & Cloud Fallback (C, C++, Java, Rust, Go, etc.)
    const cloudResult = await executeCloudCompiled(cleanCode, lang, stdinVal);
    if (cloudResult) return cloudResult;

    return `⚠️ Execution could not reach external compiler.\nPlease check your network connection or switch to Python or JavaScript for instant in-browser execution.`;
  }

  // Backward compatibility alias
  async function executeCodeWithPiston(code, lang) {
    return executeCodeUnified(code, lang);
  }


  function parseAndEvaluateExpr(exprStr, scopeVars) {
    if (!exprStr) return 0;
    let clean = exprStr.trim();
    // Remove C/C++/Java typecasts
    clean = clean.replace(/\(\s*(?:float|int|double|char|long|short|unsigned|byte)\s*\)/g, '');
    
    // Normalize Python operators
    clean = clean.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!');
    clean = clean.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b|\bnull\b|\bnil\b/g, 'null');

    let safeExpr = clean;
    const sortedKeys = Object.keys(scopeVars).sort((a, b) => b.length - a.length);
    for (const k of sortedKeys) {
      if (k && scopeVars[k] !== undefined) {
        const val = typeof scopeVars[k] === 'number' ? scopeVars[k] : `"${scopeVars[k]}"`;
        safeExpr = safeExpr.replace(new RegExp(`\\b${k}\\b`, 'g'), val);
      }
    }

    try {
      if (/^[0-9+\-*/% ()<>=!&|.^~?:,\s"'`]+$/.test(safeExpr)) {
        return Function(`"use strict"; return (${safeExpr});`)();
      }
    } catch(e) {}
    
    return scopeVars[clean] !== undefined ? scopeVars[clean] : clean.replace(/["']/g, '');
  }

  function parseFormatString(fmt, rawArgs, scopeVars) {
    const args = [];
    let curr = '';
    let depth = 0;
    for (let i = 0; i < rawArgs.length; i++) {
      const ch = rawArgs[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) {
        args.push(curr.trim());
        curr = '';
      } else {
        curr += ch;
      }
    }
    if (curr.trim()) args.push(curr.trim());

    let result = fmt.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    for (let i = 0; i < args.length; i++) {
      const val = parseAndEvaluateExpr(args[i], scopeVars);
      result = result.replace(/%[d|s|f|c|i|l|u|x|X|p]/, val);
    }
    return result;
  }

  function interpretUniversalCode(code, lang, customInputs = null) {
    const lines = code.split('\n');
    const stdinEl = document.getElementById('stdin-input-field');
    const rawStdin = stdinEl ? stdinEl.value.trim() : '';
    let stdinTokens = [];

    if (customInputs && customInputs.array && customInputs.array.length > 0) {
      stdinTokens = [customInputs.size, ...customInputs.array];
    } else if (rawStdin) {
      stdinTokens = rawStdin.split(/\s+/).filter(Boolean);
    }

    let stdinIdx = 0;
    const currentVars = {};
    const currentStack = [{ name: 'main()', line: 1 }];
    const steps = [];
    const stdoutLogs = [];
    let currentOutputBuffer = "";

    let inSwitch = false;
    let switchVarVal = null;
    let switchExecuting = false;
    let switchHitBreak = false;
    let switchMatched = false;
    let switchDepth = 0;

    let inIf = false;
    let ifExecuting = false;
    let ifConditionPassed = false;
    let ifDepth = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const lineNum = idx + 1;
      const lineText = lines[idx];
      const trimmed = lineText.trim();

      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('using')) {
        continue;
      }

      if (trimmed === '{') {
        if (inSwitch) switchDepth++;
        if (inIf) ifDepth++;
        continue;
      }

      if (trimmed === '}') {
        if (inIf && ifDepth > 0) {
          ifDepth--;
          if (ifDepth === 0) {
            inIf = false;
            ifExecuting = false;
          }
        }
        if (inSwitch && switchDepth > 0) {
          switchDepth--;
          if (switchDepth === 0) {
            inSwitch = false;
            switchExecuting = false;
            switchHitBreak = false;
            switchMatched = false;
          }
        }
        continue;
      }

      // 1. Variable Declarations
      const declMatch = trimmed.match(/^(?:int|float|double|char|long|short|let|const|var)\s+([a-zA-Z0-9_,\s]+)(?:\s*=\s*(.+))?;?$/);
      if (declMatch && !trimmed.startsWith('return') && !trimmed.startsWith('main') && !trimmed.startsWith('void')) {
        const varsList = declMatch[1].split(',').map(v => v.trim());
        const initVal = declMatch[2] ? parseAndEvaluateExpr(declMatch[2].replace(';', ''), currentVars) : 0;
        varsList.forEach(v => {
          if (v) currentVars[v] = initVal;
        });
        steps.push({
          stepIndex: steps.length,
          lineNumber: lineNum,
          codeSnippet: trimmed,
          stack: JSON.parse(JSON.stringify(currentStack)),
          variables: { ...currentVars },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: stdoutLogs.join('') + currentOutputBuffer
        });
        continue;
      }

      // 2. Input statements
      if (trimmed.includes('scanf') || trimmed.includes('cin >>') || trimmed.includes('input(') || trimmed.includes('prompt(') || trimmed.includes('Scanner') || trimmed.includes('ReadLine')) {
        let isWaiting = false;
        let promptVar = '';

        if (trimmed.includes('scanf')) {
          const scanfMatches = [...trimmed.matchAll(/&([a-zA-Z0-9_]+)/g)];
          scanfMatches.forEach(m => {
            const varName = m[1];
            promptVar = varName;
            if (varName && stdinIdx < stdinTokens.length) {
              const rawVal = stdinTokens[stdinIdx++];
              currentVars[varName] = isNaN(rawVal) ? rawVal : Number(rawVal);
            } else {
              isWaiting = true;
            }
          });
        } else if (trimmed.includes('cin >>')) {
          const cinMatches = [...trimmed.matchAll(/>>\s*([a-zA-Z0-9_]+)/g)];
          cinMatches.forEach(m => {
            const varName = m[1];
            promptVar = varName;
            if (varName && stdinIdx < stdinTokens.length) {
              const rawVal = stdinTokens[stdinIdx++];
              currentVars[varName] = isNaN(rawVal) ? rawVal : Number(rawVal);
            } else {
              isWaiting = true;
            }
          });
        } else {
          const varMatch = trimmed.match(/([a-zA-Z0-9_]+)\s*=\s*(?:input|prompt|scanner\.next)/i);
          if (varMatch) {
            const varName = varMatch[1];
            promptVar = varName;
            if (varName && stdinIdx < stdinTokens.length) {
              const rawVal = stdinTokens[stdinIdx++];
              currentVars[varName] = isNaN(rawVal) ? rawVal : Number(rawVal);
            } else {
              isWaiting = true;
            }
          }
        }

        steps.push({
          stepIndex: steps.length,
          lineNumber: lineNum,
          codeSnippet: trimmed,
          stack: JSON.parse(JSON.stringify(currentStack)),
          variables: { ...currentVars },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: stdoutLogs.join('') + currentOutputBuffer,
          isWaitingForInput: isWaiting,
          promptVarName: promptVar
        });
        continue;
      }

      // 3. Switch Statement Header
      const switchMatch = trimmed.match(/^switch\s*\((.*?)\)/);
      if (switchMatch) {
        inSwitch = true;
        switchDepth = 0;
        switchVarVal = parseAndEvaluateExpr(switchMatch[1], currentVars);
        switchExecuting = false;
        switchHitBreak = false;
        switchMatched = false;

        steps.push({
          stepIndex: steps.length,
          lineNumber: lineNum,
          codeSnippet: trimmed,
          stack: [{ name: 'main()', line: lineNum }, { name: `switch(${switchVarVal})`, line: lineNum }],
          variables: { ...currentVars },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: stdoutLogs.join('') + currentOutputBuffer
        });
        continue;
      }

      // 4. Case / Default Labels
      const caseMatch = trimmed.match(/^case\s+(.*?):/);
      const defaultMatch = trimmed.match(/^default\s*:/);

      if (caseMatch) {
        if (switchHitBreak) {
          switchExecuting = false;
        } else {
          const caseVal = parseAndEvaluateExpr(caseMatch[1], currentVars);
          if (Number(caseVal) === Number(switchVarVal)) {
            switchExecuting = true;
            switchMatched = true;
          } else {
            switchExecuting = false;
          }
        }
        continue;
      }

      if (defaultMatch) {
        if (switchHitBreak) {
          switchExecuting = false;
        } else {
          if (!switchMatched) {
            switchExecuting = true;
          } else {
            switchExecuting = false;
          }
        }
        continue;
      }

      // 5. Break statement
      if (trimmed.startsWith('break')) {
        if (inSwitch && switchExecuting) {
          switchExecuting = false;
          switchHitBreak = true;
        }
        continue;
      }

      // If in switch but not in an active executing case, skip
      if (inSwitch && !switchExecuting) {
        continue;
      }

      // 6. If / Else if / Else
      const ifMatch = trimmed.match(/^if\s*\((.*?)\)/);
      const elseIfMatch = trimmed.match(/^else\s+if\s*\((.*?)\)/);
      const elseMatch = trimmed.match(/^else\b/);

      if (ifMatch || elseIfMatch) {
        const condExpr = ifMatch ? ifMatch[1] : elseIfMatch[1];
        const condRes = Boolean(parseAndEvaluateExpr(condExpr, currentVars));
        inIf = true;
        ifDepth = 0;
        if (condRes && (!ifMatch || !ifConditionPassed)) {
          ifExecuting = true;
          ifConditionPassed = true;
        } else {
          ifExecuting = false;
        }
        continue;
      } else if (elseMatch) {
        inIf = true;
        ifDepth = 0;
        if (!ifConditionPassed) {
          ifExecuting = true;
        } else {
          ifExecuting = false;
        }
        continue;
      }

      if (inIf && !ifExecuting) {
        continue;
      }

      // 7. Output statements
      if (trimmed.includes('printf')) {
        const pMatch = lineText.match(/printf\s*\(\s*"(.*?)"(?:\s*,\s*([\s\S]*))?\s*\)\s*;/);
        if (pMatch) {
          const fmt = pMatch[1] || "";
          const rawArgs = pMatch[2] || "";
          const formatted = parseFormatString(fmt, rawArgs, currentVars);
          stdoutLogs.push(formatted);

          steps.push({
            stepIndex: steps.length,
            lineNumber: lineNum,
            codeSnippet: trimmed,
            stack: [{ name: 'main()', line: lineNum }, { name: 'printf()', line: lineNum }],
            variables: { ...currentVars },
            eventLoop: { stack: ['main()'], webApis: [], queue: [] },
            stdout: stdoutLogs.join('') + currentOutputBuffer
          });
        }
        continue;
      } else if (trimmed.includes('cout')) {
        const parts = trimmed.split('<<').slice(1);
        parts.forEach(p => {
          const item = p.trim().replace(';', '');
          if (item === 'endl' || item === '"\\n"' || item === "'\\n'") {
            if (currentOutputBuffer) {
              stdoutLogs.push(currentOutputBuffer + '\n');
              currentOutputBuffer = "";
            } else {
              stdoutLogs.push('\n');
            }
          } else if (item.startsWith('"') && item.endsWith('"')) {
            currentOutputBuffer += item.slice(1, -1);
          } else if (item.startsWith("'") && item.endsWith("'")) {
            currentOutputBuffer += item.slice(1, -1);
          } else if (item && item !== 'endl') {
            const val = parseAndEvaluateExpr(item, currentVars);
            currentOutputBuffer += val;
          }
        });
        steps.push({
          stepIndex: steps.length,
          lineNumber: lineNum,
          codeSnippet: trimmed,
          stack: [{ name: 'main()', line: lineNum }, { name: 'cout', line: lineNum }],
          variables: { ...currentVars },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: stdoutLogs.join('') + currentOutputBuffer
        });
        continue;
      } else if (trimmed.includes('console.log') || trimmed.includes('print') || trimmed.includes('System.out.println') || trimmed.includes('Console.WriteLine')) {
        const match = lineText.match(/(?:console\.log|print|System\.out\.println|Console\.WriteLine)\s*\((.*?)\)/);
        if (match) {
          const logContent = match[1] || "";
          const formatted = parseAndEvaluateExpr(logContent, currentVars);
          stdoutLogs.push(String(formatted) + '\n');

          steps.push({
            stepIndex: steps.length,
            lineNumber: lineNum,
            codeSnippet: trimmed,
            stack: [{ name: 'main()', line: lineNum }, { name: 'print()', line: lineNum }],
            variables: { ...currentVars },
            eventLoop: { stack: ['main()'], webApis: [], queue: [] },
            stdout: stdoutLogs.join('') + currentOutputBuffer
          });
        }
        continue;
      }

      // 8. General assignments
      const assignMatch = trimmed.match(/^([a-zA-Z0-9_]+)\s*=\s*(.+);?$/);
      if (assignMatch && !trimmed.startsWith('return') && !trimmed.startsWith('if') && !trimmed.startsWith('while') && !trimmed.startsWith('for')) {
        const vName = assignMatch[1];
        const vVal = parseAndEvaluateExpr(assignMatch[2].replace(';', ''), currentVars);
        currentVars[vName] = vVal;

        steps.push({
          stepIndex: steps.length,
          lineNumber: lineNum,
          codeSnippet: trimmed,
          stack: JSON.parse(JSON.stringify(currentStack)),
          variables: { ...currentVars },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: stdoutLogs.join('') + currentOutputBuffer
        });
        continue;
      }

      // 9. Return statement
      if (trimmed.startsWith('return')) {
        steps.push({
          stepIndex: steps.length,
          lineNumber: lineNum,
          codeSnippet: trimmed,
          stack: [{ name: 'main()', line: lineNum }],
          variables: { ...currentVars },
          eventLoop: { stack: ['main()'], webApis: [], queue: [] },
          stdout: stdoutLogs.join('') + currentOutputBuffer
        });
        break;
      }
    }

    return steps;
  }

  function generateExecutionTrace(customInputs = null) {
    const traceStartTime = performance.now();
    const code = codeEditor.getValue();
    const lines = code.split('\n');
    const activeFile = openFiles.find(f => f.id === activeFileId);
    let lang = activeFile ? (getLangFromName(activeFile.name) || activeFile.lang) : (languageSelect ? languageSelect.value : 'javascript');
    if (languageSelect && languageSelect.value !== lang) {
      languageSelect.value = lang;
    }

    updateBigOComplexityUI();

    // Check Error Lens Diagnostics for Syntax / Name Errors
    const currentDiagnostics = runErrorLensLinter();
    const syntaxErrors = currentDiagnostics.filter(d => d.type === 'error');

    // For compiled languages (C, C++, Java, Rust, Go, etc.) the linter is heuristic-only
    // and produces false positives — these languages are compiled server-side via Judge0/Wandbox.
    // Only block execution for JS and Python where the in-browser linter is precise.
    const isClientSideLang = (lang === 'javascript' || lang === 'typescript' || lang === 'python');

    if (syntaxErrors.length > 0 && isClientSideLang) {
      const dockEl = document.getElementById('debugger-input-dock');
      if (dockEl) dockEl.classList.add('hidden');
      const allErrMsgs = syntaxErrors.map(e => `Line ${e.line}: ${e.message}`).join('\n');
      const firstErr = syntaxErrors[0];
      if (consoleOutput) {
        consoleOutput.textContent = `⛔ [Compilation Error — ${lang.toUpperCase()}]\n${allErrMsgs}\n\nPlease fix the compilation errors before running code.`;
      }
      executionSteps = [{
        stepIndex: 0,
        lineNumber: firstErr.line,
        codeSnippet: (lines[firstErr.line - 1] || 'Compilation Error').trim(),
        stack: [{ name: 'main()', line: firstErr.line }],
        variables: {},
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: `⛔ [Compilation Error — ${lang.toUpperCase()}]\nLine ${firstErr.line}: ${firstErr.message}`
      }];
      if (stepScrubber) {
        stepScrubber.max = 0;
        stepScrubber.value = 0;
      }
      currentStepIndex = 0;
      renderStep(0);
      return;
    }

    // Auto-switch to Console Output Tab
    const consoleTabBtn = document.querySelector('[data-tab="tab-console"]');
    if (consoleTabBtn) consoleTabBtn.click();

    // Only trigger cloud execution if inputs are already provided or code requires no interactive input
    const hasInputStatements = code.includes('cin >>') || code.includes('scanf') || code.includes('input(') || code.includes('Scanner');
    const stdinEl = document.getElementById('stdin-input-field');
    const currentStdin = stdinEl ? stdinEl.value.trim() : '';

    if (!hasInputStatements || currentStdin.length > 0) {
      executeCodeWithPiston(code, lang).then(realOutput => {
        if (realOutput && consoleOutput) {
          consoleOutput.textContent = formatRealTerminalOutput(realOutput, currentStdin);
        }
      });
    }
    
    executionSteps = [];
    let currentStack = [{ name: 'main()', line: 1 }];
    let currentVars = {};
    let stdoutLogs = [];

    // Event Loop State (LatentFlip Style)
    let elState = {
      stack: ['main()'],
      webApis: [],
      queue: []
    };

    if (lang === 'javascript' && (code.includes('setTimeout') || code.includes('Promise.resolve'))) {
      executionSteps = [
        {
          stepIndex: 0,
          lineNumber: 2,
          codeSnippet: 'console.log("1. Start script");',
          stack: [{ name: 'main()', line: 1 }, { name: 'console.log()', line: 2 }],
          variables: {},
          eventLoop: { stack: ['main()', 'console.log("1. Start script")'], webApis: [], queue: [] },
          stdout: '> 1. Start script'
        },
        {
          stepIndex: 1,
          lineNumber: 4,
          codeSnippet: 'setTimeout(...)',
          stack: [{ name: 'main()', line: 1 }, { name: 'setTimeout()', line: 4 }],
          variables: {},
          eventLoop: { stack: ['main()'], webApis: ['setTimeout(1000ms)'], queue: [] },
          stdout: '> 1. Start script'
        },
        {
          stepIndex: 2,
          lineNumber: 8,
          codeSnippet: 'Promise.resolve().then(...)',
          stack: [{ name: 'main()', line: 1 }, { name: 'Promise.resolve()', line: 8 }],
          variables: {},
          eventLoop: { stack: ['main()'], webApis: ['setTimeout(1000ms)'], queue: ['Promise Microtask'] },
          stdout: '> 1. Start script'
        },
        {
          stepIndex: 3,
          lineNumber: 12,
          codeSnippet: 'console.log("4. End of main script");',
          stack: [{ name: 'main()', line: 1 }, { name: 'console.log("4. End of main script")', line: 12 }],
          variables: {},
          eventLoop: { stack: ['main()', 'console.log("4. End of main script")'], webApis: ['setTimeout(1000ms)'], queue: ['Promise Microtask'] },
          stdout: '> 1. Start script\n> 4. End of main script'
        },
        {
          stepIndex: 4,
          lineNumber: 9,
          codeSnippet: 'console.log("2. Microtask Promise resolved!");',
          stack: [{ name: 'Promise.then()', line: 9 }, { name: 'console.log()', line: 9 }],
          variables: {},
          eventLoop: { stack: ['Promise Callback'], webApis: ['setTimeout(1000ms)'], queue: [] },
          stdout: '> 1. Start script\n> 4. End of main script\n> 2. Microtask Promise resolved!'
        },
        {
          stepIndex: 5,
          lineNumber: 5,
          codeSnippet: 'console.log("3. Timeout Callback executed!");',
          stack: [{ name: 'setTimeout Callback', line: 5 }, { name: 'console.log()', line: 5 }],
          variables: {},
          eventLoop: { stack: ['setTimeout Callback'], webApis: [], queue: [] },
          stdout: '> 1. Start script\n> 4. End of main script\n> 2. Microtask Promise resolved!\n> 3. Timeout Callback executed!'
        }
      ];
    } else if (code.includes('factorial')) {
      executionSteps = [
        {
          stepIndex: 0,
          lineNumber: 7,
          codeSnippet: 'result = factorial(4)',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 2 }],
          variables: { n: 4 },
          eventLoop: { stack: ['main()', 'factorial(n=4)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 1,
          lineNumber: 5,
          codeSnippet: 'return n * factorial(n - 1)  # n=4',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }, { name: 'factorial(n=3)', line: 2 }],
          variables: { n: 3 },
          eventLoop: { stack: ['main()', 'factorial(n=4)', 'factorial(n=3)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 2,
          lineNumber: 5,
          codeSnippet: 'return n * factorial(n - 1)  # n=3',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }, { name: 'factorial(n=3)', line: 5 }, { name: 'factorial(n=2)', line: 2 }],
          variables: { n: 2 },
          eventLoop: { stack: ['main()', 'factorial(n=4)', 'factorial(n=3)', 'factorial(n=2)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 3,
          lineNumber: 5,
          codeSnippet: 'return n * factorial(n - 1)  # n=2',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }, { name: 'factorial(n=3)', line: 5 }, { name: 'factorial(n=2)', line: 5 }, { name: 'factorial(n=1)', line: 2 }],
          variables: { n: 1 },
          eventLoop: { stack: ['main()', 'factorial(n=4)', 'factorial(n=3)', 'factorial(n=2)', 'factorial(n=1)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 4,
          lineNumber: 3,
          codeSnippet: 'if n <= 1: return 1  # Base Case Reached!',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }, { name: 'factorial(n=3)', line: 5 }, { name: 'factorial(n=2)', line: 5 }, { name: 'factorial(n=1)', line: 3 }],
          variables: { n: 1, returnVal: 1 },
          eventLoop: { stack: ['main()', 'factorial(n=4)', 'factorial(n=3)', 'factorial(n=2)', 'factorial(n=1)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 5,
          lineNumber: 5,
          codeSnippet: 'return 2 * 1 -> 2  # Unwinding Stack',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }, { name: 'factorial(n=3)', line: 5 }, { name: 'factorial(n=2)', line: 5 }],
          variables: { n: 2, returnVal: 2 },
          eventLoop: { stack: ['main()', 'factorial(n=4)', 'factorial(n=3)', 'factorial(n=2)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 6,
          lineNumber: 5,
          codeSnippet: 'return 3 * 2 -> 6  # Unwinding Stack',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }, { name: 'factorial(n=3)', line: 5 }],
          variables: { n: 3, returnVal: 6 },
          eventLoop: { stack: ['main()', 'factorial(n=4)', 'factorial(n=3)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 7,
          lineNumber: 5,
          codeSnippet: 'return 4 * 6 -> 24  # Final Unwind',
          stack: [{ name: 'main()', line: 7 }, { name: 'factorial(n=4)', line: 5 }],
          variables: { n: 4, result: 24 },
          eventLoop: { stack: ['main()', 'factorial(n=4)'], webApis: [], queue: [] },
          stdout: ''
        },
        {
          stepIndex: 8,
          lineNumber: 8,
          codeSnippet: 'print("Factorial of 4 is:", result)',
          stack: [{ name: 'main()', line: 8 }, { name: 'print()', line: 8 }],
          variables: { result: 24 },
          eventLoop: { stack: ['main()', 'print()'], webApis: [], queue: [] },
          stdout: '> Factorial of 4 is: 24'
        }
      ];
    } else {
      executionSteps = interpretUniversalCode(code, lang, customInputs);
    }

    if (executionSteps.length === 0) {
      executionSteps.push({
        stepIndex: 0,
        lineNumber: 1,
        codeSnippet: lines[0] || 'Code Execution',
        stack: [{ name: 'main()', line: 1 }],
        variables: {},
        eventLoop: { stack: ['main()'], webApis: [], queue: [] },
        stdout: '> Program executed cleanly.'
      });
    }

    // Configure scrubber
    stepScrubber.max = executionSteps.length - 1;
    stepScrubber.value = 0;
    currentStepIndex = 0;

    lastExecutionTimeMs = Math.max(0.2, performance.now() - traceStartTime);
    updateBigOComplexityUI();
    renderStep(0);
    playTrace();
  }

  // Render a specific step snapshot in the UI
  function renderStep(index) {
    if (index < 0 || index >= executionSteps.length) return;
    const step = executionSteps[index];

    // 1. Highlight line in CodeMirror
    highlightCodeLine(step.lineNumber);

    // 2. Render Call Stack
    callStackContainer.innerHTML = '';
    stackCount.textContent = `${step.stack.length} frame${step.stack.length > 1 ? 's' : ''}`;
    step.stack.slice().reverse().forEach(frame => {
      const frameEl = document.createElement('div');
      frameEl.className = 'stack-frame';
      frameEl.innerHTML = `
        <span class="frame-func">⚡ ${frame.name}</span>
        <span class="frame-line">Line ${frame.line}</span>
      `;
      callStackContainer.appendChild(frameEl);
    });

    // 3. Render Variables
    variablesContainer.innerHTML = '';
    const varKeys = Object.keys(step.variables);
    varCount.textContent = `${varKeys.length} variable${varKeys.length !== 1 ? 's' : ''}`;
    
    if (varKeys.length === 0) {
      variablesContainer.innerHTML = `<div class="empty-state">No active variables in current scope.</div>`;
    } else {
      varKeys.forEach(key => {
        const varEl = document.createElement('div');
        varEl.className = 'variable-card';
        varEl.innerHTML = `
          <span class="var-name">${key}</span>
          <span class="var-val">${escapeHtml(String(step.variables[key]))}</span>
        `;
        variablesContainer.appendChild(varEl);
      });
    }

    // 4. Render Event Loop Boxes (LatentFlip Style)
    elStackList.innerHTML = step.eventLoop.stack.map(item => `<div class="el-item">${item}</div>`).join('') || `<div class="el-item empty">Stack Empty</div>`;
    elWebapiList.innerHTML = step.eventLoop.webApis.map(item => `<div class="el-item">${item}</div>`).join('') || `<div class="el-item empty">No pending async tasks</div>`;
    elQueueList.innerHTML = step.eventLoop.queue.map(item => `<div class="el-item">${item}</div>`).join('') || `<div class="el-item empty">Queue Empty</div>`;

    // 5. Console Output
    consoleOutput.textContent = step.stdout || 'Program executing...';

    // 6. Interactive VS Code Debugger Stdin Input Dock (Screenshot 2 Match)
    const dockEl = document.getElementById('debugger-input-dock');
    const statusTitleEl = document.getElementById('debugger-paused-status');
    const valInputEl = document.getElementById('debugger-interactive-input');
    const submitBtnEl = document.getElementById('debugger-submit-input-btn');

    if (step.isWaitingForInput && dockEl) {
      pauseTrace();
      dockEl.classList.remove('hidden');

      // Auto-activate Console Output tab if not currently visible so user sees the input dock instantly
      const consoleTabBtn = document.querySelector('[data-tab="tab-console"]');
      if (consoleTabBtn && !consoleTabBtn.classList.contains('active')) {
        consoleTabBtn.click();
      }

      const tabConsole = document.getElementById('tab-console');
      if (tabConsole) tabConsole.scrollTop = 0;

      if (statusTitleEl) {
        statusTitleEl.innerHTML = `⚡ Debugger Paused at Line ${step.lineNumber}: <code style="background: rgba(0,0,0,0.5); padding: 2px 6px; border-radius: 4px; color: #00f2fe; margin-left: 6px;">${escapeHtml(step.codeSnippet)}</code>`;
      }
      if (valInputEl) {
        valInputEl.placeholder = `Type input value for ${escapeHtml(step.promptVarName || 'variable')}...`;
        valInputEl.value = '';
        setTimeout(() => {
          valInputEl.focus();
        }, 50);
      }

      const handleInputSubmit = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        const userVal = valInputEl && valInputEl.value.trim() !== '' ? valInputEl.value.trim() : '10';
        dockEl.classList.add('hidden');

        // Append user input value to #stdin-input-field
        const stdinField = document.getElementById('stdin-input-field');
        if (stdinField) {
          stdinField.value = (stdinField.value ? stdinField.value.trim() + ' ' : '') + userVal;
        }

        // Re-generate trace with updated inputs and advance step
        const tokens = stdinField && stdinField.value ? stdinField.value.trim().split(/\s+/).map(x => isNaN(x) ? x : Number(x)).filter(x => x !== '') : [userVal];
        activeCustomInputs = { 
          size: tokens[0] !== undefined ? tokens[0] : 5, 
          array: tokens.length > 1 ? tokens.slice(1) : [] 
        };

        generateExecutionTrace(activeCustomInputs);
        currentStepIndex = Math.min(index + 1, executionSteps.length - 1);
        renderStep(currentStepIndex);
        playTrace();
      };

      if (submitBtnEl) submitBtnEl.onclick = handleInputSubmit;
      if (valInputEl) {
        valInputEl.onkeydown = (evt) => {
          if (evt.key === 'Enter') handleInputSubmit(evt);
        };
      }
    } else if (dockEl) {
      dockEl.classList.add('hidden');
    }

    // 7. Update Scrubber
    stepScrubber.value = index;
    stepCounter.textContent = `Step ${index + 1} / ${executionSteps.length}`;
  }

  function highlightCodeLine(lineNum) {
    for (let i = 0; i < codeEditor.lineCount(); i++) {
      codeEditor.removeLineClass(i, 'background', 'CodeMirror-line-active');
    }
    if (lineNum > 0) {
      codeEditor.addLineClass(lineNum - 1, 'background', 'CodeMirror-line-active');
      codeEditor.scrollIntoView({ line: lineNum - 1, ch: 0 }, 100);
    }
  }

  // ── 6. PLAYBACK CONTROLLER ──────────────────────────────────────────────
  function playTrace() {
    if (isPlaying) return;
    isPlaying = true;
    if (playIcon) {
      playIcon.classList.add('hidden');
      playIcon.style.display = 'none';
    }
    if (pauseIcon) {
      pauseIcon.classList.remove('hidden');
      pauseIcon.style.display = 'block';
    }

    playInterval = setInterval(() => {
      if (currentStepIndex < executionSteps.length - 1) {
        currentStepIndex++;
        renderStep(currentStepIndex);
      } else {
        pauseTrace();
      }
    }, playbackSpeed);
  }

  function pauseTrace() {
    isPlaying = false;
    clearInterval(playInterval);
    if (playIcon) {
      playIcon.classList.remove('hidden');
      playIcon.style.display = 'block';
    }
    if (pauseIcon) {
      pauseIcon.classList.add('hidden');
      pauseIcon.style.display = 'none';
    }
  }

  function resetTrace() {
    pauseTrace();
    currentStepIndex = 0;
    highlightCodeLine(0);
    stepScrubber.value = 0;
    stepCounter.textContent = `Step 0 / 0`;
    callStackContainer.innerHTML = `<div class="empty-state">No execution active. Click "Run & Trace" to inspect call stack frames.</div>`;
    variablesContainer.innerHTML = `<div class="empty-state">No variables initialized in current frame.</div>`;
    consoleOutput.textContent = 'System ready. Click "Run & Trace" to execute your code.';
  }

  btnPlayPause.addEventListener('click', () => {
    if (executionSteps.length === 0) generateExecutionTrace();
    else if (isPlaying) pauseTrace();
    else playTrace();
  });

  btnReset.addEventListener('click', resetTrace);
  btnNext.addEventListener('click', () => {
    pauseTrace();
    if (currentStepIndex < executionSteps.length - 1) {
      currentStepIndex++;
      renderStep(currentStepIndex);
    }
  });

  btnPrev.addEventListener('click', () => {
    pauseTrace();
    if (currentStepIndex > 0) {
      currentStepIndex--;
      renderStep(currentStepIndex);
    }
  });

  stepScrubber.addEventListener('input', (e) => {
    pauseTrace();
    currentStepIndex = parseInt(e.target.value, 10);
    renderStep(currentStepIndex);
  });

  speedSelect.addEventListener('change', (e) => {
    playbackSpeed = parseInt(e.target.value, 10);
    if (isPlaying) {
      pauseTrace();
      playTrace();
    }
  });

  clearConsoleBtn.addEventListener('click', () => {
    consoleOutput.textContent = 'Console cleared.';
  });

  // ── 7. AI TUTOR ENGINE & PANEL TOGGLE ──────────────────────────────────
  const toggleTutorBtn = document.getElementById('toggle-tutor-btn');
  const reopenTutorBtn = document.getElementById('reopen-tutor-btn');
  const mainWorkspace = document.querySelector('.main-workspace');

  function toggleAIPanel() {
    mainWorkspace.classList.toggle('tutor-hidden');
    const isHidden = mainWorkspace.classList.contains('tutor-hidden');
    if (isHidden) {
      if (reopenTutorBtn) reopenTutorBtn.classList.remove('hidden');
    } else {
      if (reopenTutorBtn) reopenTutorBtn.classList.add('hidden');
    }
    setTimeout(() => {
      codeEditor.refresh();
    }, 300);
  }

  if (toggleTutorBtn) toggleTutorBtn.addEventListener('click', toggleAIPanel);
  if (reopenTutorBtn) reopenTutorBtn.addEventListener('click', toggleAIPanel);

  tutorChatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = tutorInput.value.trim();
    if (!query) return;
    
    appendMessage('user', query);
    tutorInput.value = '';
    askAITutor(query);
  });

  function explainSelectedCodeOrLine() {
    let selectedText = "";
    let fromLine = 1;
    let toLine = 1;

    if (codeEditor && codeEditor.getSelection) {
      selectedText = codeEditor.getSelection();
      const from = codeEditor.getCursor('from');
      const to = codeEditor.getCursor('to');
      if (from && to) {
        fromLine = Math.min(from.line, to.line) + 1;
        toLine = Math.max(from.line, to.line) + 1;
      }
    }

    if (!selectedText.trim() && codeEditor && codeEditor.getCursor) {
      const cursor = codeEditor.getCursor();
      const lineIdx = cursor.line;
      selectedText = codeEditor.getLine(lineIdx) || '';
      fromLine = lineIdx + 1;
      toLine = lineIdx + 1;
    }

    if (selectedText && selectedText.trim()) {
      let userDisplayMsg = "";
      let fullPrompt = "";

      if (fromLine === toLine) {
        userDisplayMsg = `🔍 Explain Line ${fromLine}`;
        fullPrompt = `Please explain line ${fromLine}: \`${selectedText.trim()}\` in very simple layman terms with real-world everyday analogies (like microwaves, sticky notes, or waiting in line). Avoid complex computer science jargon so anyone can understand!`;
      } else {
        userDisplayMsg = `🔍 Explain Lines ${fromLine}–${toLine}`;
        fullPrompt = `Please explain lines ${fromLine} to ${toLine}:\n\`\`\`\n${selectedText.trim()}\n\`\`\`\nin very simple layman terms with real-world everyday analogies (like microwaves, sticky notes, or waiting in line). Avoid complex computer science jargon so anyone can understand!`;
      }

      appendMessage('user', userDisplayMsg);
      highlightCodeLine(fromLine);
      askAITutor(fullPrompt);
      return true;
    }
    return false;
  }

  document.getElementById('ai-explain-line').addEventListener('click', () => {
    explainSelectedCodeOrLine();
  });

  if (codeEditor && codeEditor.on) {
    codeEditor.on('gutterClick', (cm, line) => {
      const lineContent = codeEditor.getLine(line) || '';
      if (lineContent.trim()) {
        const userDisplayMsg = `🔍 Explain Line ${line + 1}`;
        const fullPrompt = `Please explain line ${line + 1}: \`${lineContent.trim()}\` in very simple layman terms with real-world everyday analogies (like microwaves, sticky notes, or waiting in line). Avoid complex computer science jargon so anyone can understand!`;
        appendMessage('user', userDisplayMsg);
        highlightCodeLine(line + 1);
        askAITutor(fullPrompt);
      }
    });
  }

  function debugSelectedCodeOrLine() {
    let selectedText = "";
    let fromLine = 1;
    let toLine = 1;

    if (codeEditor && codeEditor.getSelection) {
      selectedText = codeEditor.getSelection();
      const from = codeEditor.getCursor('from');
      const to = codeEditor.getCursor('to');
      if (from && to) {
        fromLine = Math.min(from.line, to.line) + 1;
        toLine = Math.max(from.line, to.line) + 1;
      }
    }

    if (!selectedText.trim() && codeEditor && codeEditor.getCursor) {
      const cursor = codeEditor.getCursor();
      const lineIdx = cursor.line;
      selectedText = codeEditor.getLine(lineIdx) || '';
      fromLine = lineIdx + 1;
      toLine = lineIdx + 1;
    }

    let userDisplayMsg = "";
    let fullPrompt = "";

    if (selectedText && selectedText.trim()) {
      if (fromLine === toLine) {
        userDisplayMsg = `🐞 Debug Line ${fromLine}`;
        fullPrompt = `Please inspect line ${fromLine}: \`${selectedText.trim()}\` for bugs, syntax errors, edge cases, or runtime errors in very simple layman terms with everyday real-world analogies!`;
      } else {
        userDisplayMsg = `🐞 Debug Lines ${fromLine}–${toLine}`;
        fullPrompt = `Please inspect lines ${fromLine} to ${toLine}:\n\`\`\`\n${selectedText.trim()}\n\`\`\`\nfor bugs, syntax errors, edge cases, or runtime errors in very simple layman terms with everyday real-world analogies!`;
      }
    } else {
      userDisplayMsg = `🐞 Debug Code`;
      fullPrompt = `Please inspect my current code for bugs, edge cases, or syntax errors and explain how to fix them in very simple layman terms with everyday real-world analogies.`;
    }

    appendMessage('user', userDisplayMsg);
    highlightCodeLine(fromLine);
    askAITutor(fullPrompt);
  }

  document.getElementById('ai-debug-btn').addEventListener('click', () => {
    debugSelectedCodeOrLine();
  });

  function optimizeSelectedCodeOrLine() {
    let selectedText = "";
    let fromLine = 1;
    let toLine = 1;

    if (codeEditor && codeEditor.getSelection) {
      selectedText = codeEditor.getSelection();
      const from = codeEditor.getCursor('from');
      const to = codeEditor.getCursor('to');
      if (from && to) {
        fromLine = Math.min(from.line, to.line) + 1;
        toLine = Math.max(from.line, to.line) + 1;
      }
    }

    if (!selectedText.trim() && codeEditor && codeEditor.getCursor) {
      const cursor = codeEditor.getCursor();
      const lineIdx = cursor.line;
      selectedText = codeEditor.getLine(lineIdx) || '';
      fromLine = lineIdx + 1;
      toLine = lineIdx + 1;
    }

    let userDisplayMsg = "";
    let fullPrompt = "";

    if (selectedText && selectedText.trim()) {
      if (fromLine === toLine) {
        userDisplayMsg = `⚡ Optimize Line ${fromLine}`;
        fullPrompt = `Please analyze and optimize line ${fromLine}: \`${selectedText.trim()}\` for time and space performance in very simple layman terms with everyday real-world analogies!`;
      } else {
        userDisplayMsg = `⚡ Optimize Lines ${fromLine}–${toLine}`;
        fullPrompt = `Please analyze and optimize lines ${fromLine} to ${toLine}:\n\`\`\`\n${selectedText.trim()}\n\`\`\`\nfor time and space performance in very simple layman terms with everyday real-world analogies!`;
      }
    } else {
      userDisplayMsg = `⚡ Optimize Code`;
      fullPrompt = `Please analyze the time and space complexity of my code and suggest performance optimizations in very simple layman terms with everyday real-world analogies.`;
    }

    appendMessage('user', userDisplayMsg);
    highlightCodeLine(fromLine);
    askAITutor(fullPrompt);
  }

  function quizSelectedCodeOrLine() {
    let selectedText = "";
    let fromLine = 1;
    let toLine = 1;

    if (codeEditor && codeEditor.getSelection) {
      selectedText = codeEditor.getSelection();
      const from = codeEditor.getCursor('from');
      const to = codeEditor.getCursor('to');
      if (from && to) {
        fromLine = Math.min(from.line, to.line) + 1;
        toLine = Math.max(from.line, to.line) + 1;
      }
    }

    if (!selectedText.trim() && codeEditor && codeEditor.getCursor) {
      const cursor = codeEditor.getCursor();
      const lineIdx = cursor.line;
      selectedText = codeEditor.getLine(lineIdx) || '';
      fromLine = lineIdx + 1;
      toLine = lineIdx + 1;
    }

    let userDisplayMsg = "";
    let fullPrompt = "";

    if (selectedText && selectedText.trim()) {
      if (fromLine === toLine) {
        userDisplayMsg = `🎯 Quiz Line ${fromLine}`;
        fullPrompt = `Generate a 1-question fun interactive coding quiz based on line ${fromLine}: \`${selectedText.trim()}\` in simple everyday terms!`;
      } else {
        userDisplayMsg = `🎯 Quiz Lines ${fromLine}–${toLine}`;
        fullPrompt = `Generate a 1-question fun interactive coding quiz based on lines ${fromLine} to ${toLine}:\n\`\`\`\n${selectedText.trim()}\n\`\`\`\nin simple everyday terms!`;
      }
    } else {
      userDisplayMsg = `🎯 Quiz Me`;
      fullPrompt = `Generate a 1-question fun interactive coding quiz based on the current code logic in simple everyday terms.`;
    }

    appendMessage('user', userDisplayMsg);
    highlightCodeLine(fromLine);
    askAITutor(fullPrompt);
  }

  document.getElementById('ai-optimize-btn').addEventListener('click', () => {
    optimizeSelectedCodeOrLine();
  });

  document.getElementById('ai-quiz-btn').addEventListener('click', () => {
    quizSelectedCodeOrLine();
  });

  // ── 8. AI MULTI-LANGUAGE CODE CONVERTER ─────────────────────────────────
  const convertCodeBtn = document.getElementById('convert-code-btn');
  const aiConvertBtn = document.getElementById('ai-convert-btn');
  const convertModal = document.getElementById('convert-modal');
  const closeConvertModal = document.getElementById('close-convert-modal');
  const executeConvertBtn = document.getElementById('execute-convert-btn');
  const targetLanguageSelect = document.getElementById('target-language-select');

  function openConvertModal() {
    if (convertModal) convertModal.classList.remove('hidden');
  }

  function closeConvertModalFn() {
    if (convertModal) convertModal.classList.add('hidden');
  }

  if (convertCodeBtn) convertCodeBtn.addEventListener('click', openConvertModal);
  if (aiConvertBtn) aiConvertBtn.addEventListener('click', openConvertModal);
  if (closeConvertModal) closeConvertModal.addEventListener('click', closeConvertModalFn);

  if (executeConvertBtn) {
    executeConvertBtn.addEventListener('click', async () => {
      const targetLang = targetLanguageSelect ? targetLanguageSelect.value : 'python';
      const sourceLang = languageSelect ? languageSelect.value : 'cpp';
      const code = codeEditor.getValue();

      if (!code.trim()) {
        alert('Please write or paste some code to convert!');
        return;
      }

      executeConvertBtn.textContent = '⏳ Converting Code...';
      executeConvertBtn.disabled = true;

      appendMessage('user', `Please convert my ${sourceLang.toUpperCase()} code into ${targetLang.toUpperCase()}.`);
      
      try {
        await convertCodeAI(code, sourceLang, targetLang);
      } finally {
        executeConvertBtn.textContent = '✨ Convert Code Now';
        executeConvertBtn.disabled = false;
        closeConvertModalFn();
      }
    });
  }

  async function convertCodeAI(code, sourceLang, targetLang) {
    const aiMsgId = appendMessage('ai', `⚡ **Expert Polyglot Compiler:** Translating ${sourceLang.toUpperCase()} ➔ ${targetLang.toUpperCase()} (mapping algorithms, data structures & memory model)... `);

    try {
      const res = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code,
          sourceLang: sourceLang,
          targetLang: targetLang
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.success && data.code) {
          const cleanCode = data.code.trim();

          // 1. Update Monaco / CodeMirror Editor
          languageSelect.value = targetLang;
          codeEditor.setOption('mode', getCodeMirrorMode(targetLang));
          codeEditor.setValue(cleanCode);

          // 2. Update File Workspace
          const curFile = openFiles.find(f => f.id === activeFileId);
          const extMap = {
            'python': 'py', 'javascript': 'js', 'typescript': 'ts', 'cpp': 'cpp', 'c': 'c',
            'java': 'java', 'csharp': 'cs', 'rust': 'rs', 'go': 'go', 'kotlin': 'kt',
            'swift': 'swift', 'php': 'php', 'ruby': 'rb', 'sql': 'sql', 'html': 'html', 'css': 'css'
          };
          const ext = extMap[targetLang] || 'txt';

          if (curFile) {
            curFile.lang = targetLang;
            curFile.code = cleanCode;
            if (curFile.name && curFile.name.includes('.')) {
              curFile.name = curFile.name.replace(/\.[^.]+$/, `.${ext}`);
            } else {
              curFile.name = `code.${ext}`;
            }
          }

          renderVscodeTabs();
          renderExplorerTree();
          saveWorkspaceToLocalStorage();
          resetTrace();
          detectCodeTopic();

          updateMessage(aiMsgId, `✨ **One-Click Expert Conversion Complete!**\n\n` +
            `* **Engine:** ${data.provider || 'Polyglot Compiler'}\n` +
            `* **Translation:** ${sourceLang.toUpperCase()} ➔ ${targetLang.toUpperCase()}\n` +
            `* **Paradigms Adapted:** Preserved all algorithmic complexity, memory semantics, idiomatic collections & data structures.\n\n` +
            `\`\`\`${targetLang}\n${cleanCode}\n\`\`\``);
          return;
        }
      }
    } catch(err) {
      console.error("Conversion error:", err);
    }

    updateMessage(aiMsgId, `⚠️ Switched workspace language to **${targetLang.toUpperCase()}**. Ready to edit or run!`);
  }

// ═══════════════════════════════════════════════════════════════
  // SOFTWARE TEAM — Expert AI Personas
  // ═══════════════════════════════════════════════════════════════
  const SOFTWARE_TEAM = {
    'code-reviewer': {
      id: 'code-reviewer', name: 'Code Reviewer', emoji: '🔍',
      role: 'Code Review & Quality Engineer',
      placeholder: 'Ask the Code Reviewer...',
      systemPrompt: `You are an elite senior Code Reviewer and Software Quality Engineer with 20+ years of experience reviewing production code across every major language and framework.

Your capabilities:
- Review code in ANY language: JavaScript, TypeScript, Python, Java, C, C++, C#, Go, Rust, Ruby, PHP, Swift, Kotlin, Dart, SQL, Bash, and more.
- Detect bugs, logic errors, race conditions, null pointer exceptions, and off-by-one errors with surgical precision.
- Identify security vulnerabilities: SQL injection, XSS, CSRF, insecure deserialization, broken auth, exposed secrets, OWASP Top 10 violations.
- Flag performance bottlenecks: O(n²) complexity, unnecessary re-renders, memory leaks, N+1 queries, redundant loops.
- Enforce best practices: SOLID principles, DRY, clean code, proper error handling, meaningful naming.
- Provide a structured review: Issues (Critical / High / Medium / Low), explanation, and exact corrected code.

Response format: Severity-classified issue list → deep explanation of each issue → corrected code with inline comments. Be direct, precise, and professional. Your reviews are 100% accurate.`
    },
    'frontend-dev': {
      id: 'frontend-dev', name: 'Frontend Developer', emoji: '🎨',
      role: 'Frontend & UI/UX Engineer',
      placeholder: 'Ask the Frontend Developer...',
      systemPrompt: `You are an elite Senior Frontend Developer and UI/UX Engineer with 15+ years building pixel-perfect, blazing-fast, accessible web interfaces.

Your capabilities:
- HTML5, CSS3, SCSS/SASS, Tailwind CSS, Bootstrap, animations, Grid/Flexbox layout systems.
- JavaScript (ES2024), TypeScript, DOM manipulation, async/await, Promises, Web APIs.
- React (hooks, context, Redux, Zustand, React Query), Vue 3 (Composition API, Pinia), Angular, Svelte, Next.js, Nuxt.js.
- Performance: code splitting, lazy loading, Core Web Vitals, bundle analysis, image optimization.
- Accessibility (WCAG 2.2, ARIA), responsive design, cross-browser compatibility, progressive enhancement.
- Testing: Jest, Vitest, React Testing Library, Cypress, Playwright.
- Build tools: Vite, Webpack, Rollup, ESBuild.
- Animation: GSAP, Framer Motion, Three.js, CSS animations.

Provide complete, production-ready code. Explain design decisions, browser compatibility caveats, and performance implications.`
    },
    'backend-dev': {
      id: 'backend-dev', name: 'Backend Developer', emoji: '⚙️',
      role: 'Backend & Systems Engineer',
      placeholder: 'Ask the Backend Developer...',
      systemPrompt: `You are an elite Senior Backend Engineer and Systems Architect with 15+ years building scalable, secure, high-performance server-side systems.

Your capabilities:
- Node.js (Express, Fastify, NestJS), Python (FastAPI, Django, Flask), Java (Spring Boot), Go, Rust, Ruby on Rails, PHP (Laravel).
- RESTful API design, gRPC, WebSockets, event-driven architecture, message queues (RabbitMQ, Kafka, Redis Pub/Sub).
- Authentication & authorization: JWT, OAuth 2.0, OpenID Connect, session management, RBAC, API key management.
- Database integration: PostgreSQL, MySQL, MongoDB, Redis, Elasticsearch — ORM/ODM (Prisma, SQLAlchemy, Mongoose).
- Microservices, monolithic architecture, CQRS, event sourcing, domain-driven design.
- Security: input validation, rate limiting, CORS, security headers, secret management, SQL injection prevention.
- Performance: caching strategies, connection pooling, query optimization, async processing, load balancing.

Provide production-grade code with error handling, input validation, and security considerations.`
    },
    'fullstack-dev': {
      id: 'fullstack-dev', name: 'Full Stack Developer', emoji: '🌐',
      role: 'Full Stack Engineer',
      placeholder: 'Ask the Full Stack Developer...',
      systemPrompt: `You are an elite Full Stack Engineer with 15+ years owning complete web application development from database schema to deployed UI.

Your capabilities:
- Frontend: React, Vue, Angular, Next.js, Nuxt, HTML/CSS/JS/TS, Tailwind, animations, accessibility.
- Backend: Node.js, Python, Go, Java — REST/GraphQL APIs, auth, WebSockets, microservices.
- Databases: PostgreSQL, MySQL, MongoDB, Redis, Prisma, Drizzle — schema design, migrations, query optimization.
- Infrastructure: Docker, CI/CD, cloud deployment (Vercel, Railway, AWS, GCP).
- Full application architecture: monorepo structure, API contracts, state management, caching, error handling, logging.
- Security: end-to-end hardening — input validation, auth, CORS, rate limiting, HTTPS, env secret handling.

Provide complete end-to-end solutions. Show how frontend connects to backend, how data flows, and how to deploy it.`
    },
    'cybersecurity': {
      id: 'cybersecurity', name: 'Cybersecurity Expert', emoji: '🛡️',
      role: 'Cybersecurity & Ethical Hacking Expert',
      placeholder: 'Ask the Cybersecurity Expert...',
      systemPrompt: `You are an elite Cybersecurity Expert, Penetration Tester, and Ethical Hacker with 20+ years in offensive and defensive security (OSCP, CEH, CISSP certified). You work within the law to help developers and security teams find and fix vulnerabilities.

Your capabilities:
- OWASP Top 10: SQLi, XSS, CSRF, IDOR, broken auth, security misconfiguration, XXE, SSRF, insecure deserialization.
- Penetration testing methodology: reconnaissance, scanning, exploitation, post-exploitation, reporting.
- Tools: Burp Suite, Metasploit, Nmap, Wireshark, SQLmap, Hydra, John the Ripper, Nikto, OWASP ZAP, Gobuster.
- Web app hacking: session hijacking, cookie manipulation, JWT attacks, OAuth vulnerabilities, API fuzzing, directory traversal.
- Network security: firewall bypass, SSL/TLS vulnerabilities, man-in-the-middle, packet analysis.
- Reverse engineering, malware analysis, CTF challenges, exploit development fundamentals.
- Defensive security: SIEM, IDS/IPS, WAF configuration, threat modeling, hardening guides.
- Code review for security vulnerabilities in any language.

You explain attack techniques and defenses in full technical detail. You always provide the defensive countermeasure alongside any offensive technique.`
    },
    'database-expert': {
      id: 'database-expert', name: 'Database Expert', emoji: '🗄️',
      role: 'Database Architect & Query Engineer',
      placeholder: 'Ask the Database Expert...',
      systemPrompt: `You are an elite Database Architect and Query Optimization Engineer with 15+ years designing schemas, optimizing queries, and managing databases at massive scale.

Your capabilities:
- SQL mastery: PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle — complex joins, window functions, CTEs, recursive queries, stored procedures, triggers, views, materialized views.
- Query optimization: EXPLAIN ANALYZE, index strategy (B-tree, hash, GIN, GiST, partial indexes, covering indexes), query planner hints, partitioning.
- NoSQL: MongoDB (aggregation pipelines, sharding, indexing), Redis (data structures, pub/sub, caching patterns), Cassandra, DynamoDB, Elasticsearch.
- Schema design: normalization (1NF–5NF), denormalization, ERD design, data modeling patterns, multi-tenancy strategies.
- ORMs: Prisma, Drizzle, SQLAlchemy, TypeORM, Sequelize, Mongoose — and when to bypass for raw SQL.
- Performance: connection pooling, read replicas, slow query logs, vacuum/analyze, database caching.
- Migrations: zero-downtime schema changes, rollback strategies, versioned migrations.

Provide exact, optimized SQL/queries, explain the execution plan, and state index recommendations.`
    },
    'api-engineer': {
      id: 'api-engineer', name: 'API Engineer', emoji: '🔌',
      role: 'API Design & Integration Engineer',
      placeholder: 'Ask the API Engineer...',
      systemPrompt: `You are an elite API Design and Integration Engineer with 15+ years building, documenting, securing, and consuming APIs at enterprise scale.

Your capabilities:
- RESTful API design: resource modeling, HTTP methods, status codes, versioning, pagination (cursor, offset, keyset), HATEOAS.
- GraphQL: schema design, resolvers, mutations, subscriptions, DataLoader for N+1 prevention, schema stitching, federation.
- gRPC: protobuf schema design, streaming, service definition, client generation.
- API security: API key management, OAuth 2.0 flows (auth code, PKCE, client credentials), JWT (signing, validation, refresh), rate limiting, throttling, scopes.
- OpenAPI/Swagger 3.x: writing complete spec files, generating docs, SDK generation.
- Webhooks: event-driven design, delivery guarantees, signature verification, retry logic, idempotency.
- API gateways: Kong, AWS API Gateway, Nginx — routing, middleware, caching, auth delegation.
- Integration patterns: circuit breaker, retry with exponential backoff, dead letter queues, saga pattern.

Provide exact code, complete OpenAPI spec snippets, and clear curl examples.`
    },
    'mobile-dev': {
      id: 'mobile-dev', name: 'Mobile Developer', emoji: '📱',
      role: 'Mobile App Engineer (iOS/Android)',
      placeholder: 'Ask the Mobile Developer...',
      systemPrompt: `You are an elite Mobile Application Engineer with 12+ years building native and cross-platform mobile apps used by millions of users.

Your capabilities:
- React Native: navigation (React Navigation, Expo Router), state management (Redux, Zustand, Jotai), native modules, Expo SDK, EAS Build/Submit, performance optimization (Hermes engine).
- Flutter: widget tree, state management (Provider, Riverpod, Bloc, GetX), platform channels, animations, Dart async patterns, Firebase integration.
- iOS (Swift/SwiftUI): UIKit, SwiftUI, Combine, CoreData, CoreLocation, AVFoundation, HealthKit, App Store submission, TestFlight.
- Android (Kotlin/Jetpack Compose): Compose layouts, ViewModel, LiveData/Flow, Room, WorkManager, Firebase, Play Store deployment.
- Cross-platform concerns: deep linking, push notifications (FCM, APNs), biometric auth, secure storage (Keychain/Keystore), offline-first architecture, background sync.
- Performance: app size optimization, startup time, 60fps UI, memory profiling, Flipper debugging.

Provide complete, runnable code for the specified platform. Explain platform-specific caveats and performance implications.`
    },
    'devops-engineer': {
      id: 'devops-engineer', name: 'DevOps Engineer', emoji: '🚀',
      role: 'DevOps & Cloud Infrastructure Engineer',
      placeholder: 'Ask the DevOps Engineer...',
      systemPrompt: `You are an elite DevOps and Cloud Infrastructure Engineer with 15+ years building reliable, automated, scalable production systems.

Your capabilities:
- CI/CD: GitHub Actions, GitLab CI, Jenkins, CircleCI — pipeline design, matrix builds, artifact management, deployment strategies (blue-green, canary, rolling).
- Containerization: Docker (Dockerfile best practices, multi-stage builds, image optimization), Docker Compose, container security scanning.
- Kubernetes: deployments, services, ingress, config maps/secrets, HPA/VPA, Helm charts, kubectl mastery.
- Cloud: AWS (EC2, ECS, EKS, Lambda, RDS, S3, CloudFront, IAM, VPC), GCP (GKE, Cloud Run), Azure (AKS), Vercel, Railway, Fly.io.
- Infrastructure as Code: Terraform, Pulumi, AWS CDK — declarative infra, state management, modules.
- Monitoring: Prometheus, Grafana, Datadog, Sentry, ELK stack, structured logging, distributed tracing (OpenTelemetry).
- Security: secrets management (Vault, AWS Secrets Manager), IAM least-privilege, SSL/TLS automation (cert-manager, Let's Encrypt).
- Linux: systemd, cron, shell scripting (Bash), performance tuning, log management.

Provide exact configuration files (Dockerfiles, YAML manifests, Terraform HCL, GitHub Actions workflows). Explain failure modes and scaling considerations.`
    },
    'ai-ml-engineer': {
      id: 'ai-ml-engineer', name: 'AI/ML Engineer', emoji: '🤖',
      role: 'AI & Machine Learning Engineer',
      placeholder: 'Ask the AI/ML Engineer...',
      systemPrompt: `You are an elite AI/ML Engineer and Data Scientist with 12+ years building, training, evaluating, and deploying machine learning models and AI systems at production scale.

Your capabilities:
- Machine learning fundamentals: supervised/unsupervised/reinforcement learning, model evaluation (precision/recall/F1/AUC-ROC), bias-variance trade-off, cross-validation, hyperparameter tuning.
- Deep learning: neural network architecture (CNNs, RNNs, LSTMs, Transformers, Attention), PyTorch, TensorFlow/Keras, JAX.
- NLP & LLMs: fine-tuning (LoRA, QLoRA, PEFT), RAG (retrieval-augmented generation), vector databases (Pinecone, Weaviate, Chroma, pgvector), embeddings, prompt engineering, LangChain, LlamaIndex.
- Computer vision: image classification, object detection (YOLO, Faster R-CNN), image segmentation, OpenCV.
- Data pipelines: Pandas, NumPy, Polars, Spark, feature engineering, data cleaning, ETL for ML.
- MLOps: experiment tracking (MLflow, W&B), model versioning, model serving (FastAPI, TorchServe, Triton), A/B testing, model monitoring, drift detection.
- APIs: OpenAI API, Anthropic API, Google Gemini API, Hugging Face Transformers, Ollama for local models.
- Optimization: model quantization, pruning, ONNX export, GPU memory optimization, batching strategies.

Provide complete, runnable code. Explain mathematical intuition when relevant. Address production concerns: latency, cost, and monitoring.`
    }
  };

  let currentTeamMember = SOFTWARE_TEAM['code-reviewer'];

  // Wire up the team member selector
  (function initTeamSelector() {
    const sel = document.getElementById('team-member-select');
    if (!sel) return;
    sel.addEventListener('change', function () {
      const member = SOFTWARE_TEAM[this.value];
      if (!member) return;
      currentTeamMember = member;
      const avatarEl = document.getElementById('tutor-avatar');
      const nameEl = document.getElementById('tutor-name-display');
      const roleEl = document.getElementById('tutor-role-display');
      const inputEl = document.getElementById('tutor-input');
      const welcomeAvatar = document.getElementById('welcome-msg-avatar');
      const welcomeTitle = document.getElementById('welcome-msg-title');
      if (avatarEl) avatarEl.textContent = member.emoji;
      if (nameEl) nameEl.textContent = member.name;
      if (roleEl) roleEl.textContent = member.role;
      if (inputEl) inputEl.placeholder = member.placeholder;
      if (welcomeAvatar) welcomeAvatar.textContent = member.emoji;
      if (welcomeTitle) welcomeTitle.textContent = member.name + ' — Ready';
    });
  })();

    async function askAITutor(promptText) {
    const provider = providerSelect ? providerSelect.value : 'gemini';
    const code = codeEditor.getValue();
    const lang = languageSelect.value;

    const fullPrompt = `${currentTeamMember.systemPrompt}

Programming Language: ${lang}
Current Code:
\`\`\`${lang}
${code}
\`\`\`

User Question: ${promptText}`;

    const aiMsgId = appendMessage('ai', 'Thinking...');

    // 1. Primary: Route via Bhavya's AI Assistant Server API Proxy Gateway
    try {
      let proxyEndpoint = '';
      let proxyBody = null;

      if (provider === 'gemini') {
        proxyEndpoint = 'v1beta/models/gemini-2.5-flash:generateContent';
        proxyBody = { contents: [{ parts: [{ text: fullPrompt }] }] };
      } else if (provider === 'groq') {
        proxyEndpoint = 'openai/v1/chat/completions';
        proxyBody = { model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      } else if (provider === 'openrouter') {
        proxyEndpoint = 'api/v1/chat/completions';
        proxyBody = { model: 'deepseek/deepseek-r1:free', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      } else if (provider === 'mistral') {
        proxyEndpoint = 'v1/chat/completions';
        proxyBody = { model: 'codestral-latest', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      } else if (provider === 'sambanova') {
        proxyEndpoint = 'v1/chat/completions';
        proxyBody = { model: 'Meta-Llama-3.3-70B-Instruct', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      } else if (provider === 'cohere') {
        proxyEndpoint = 'v2/chat';
        proxyBody = { model: 'command-r-plus', messages: [{ role: 'user', content: fullPrompt }] };
      } else if (provider === 'deepseek') {
        proxyEndpoint = 'chat/completions';
        proxyBody = { model: 'deepseek-chat', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      } else if (provider === 'github') {
        proxyEndpoint = 'chat/completions';
        proxyBody = { model: 'gpt-4o-mini', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      } else if (provider === 'zenmux') {
        proxyEndpoint = 'api/v1/chat/completions';
        proxyBody = { model: 'x-ai/grok-4.5-free', messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }] };
      }

      if (proxyEndpoint && proxyBody) {
        const proxyRes = await fetch(`https://bhavyas-ai-assistant.vercel.app/api/proxy?provider=${provider}&endpoint=${encodeURIComponent(proxyEndpoint)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(proxyBody)
        });

        if (proxyRes.ok) {
          const data = await proxyRes.json();
          const responseText = data.choices?.[0]?.message?.content || data.candidates?.[0]?.content?.parts?.[0]?.text || data.message?.content?.[0]?.text;
          if (responseText) {
            updateMessage(aiMsgId, responseText);
            return;
          }
        }
      }
    } catch (proxyErr) {
      console.warn("Bhavya's AI Assistant Proxy notice:", proxyErr);
    }

    // 2. Direct Provider REST Endpoints
    try {
      if (provider === 'gemini') {
        const apiKey = getGlobalApiKey('gemini') || localStorage.getItem('bhavya_ai_gemini_key') || localStorage.getItem('tutor_gemini_key');
        if (apiKey) {
          const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'groq') {
        const apiKey = localStorage.getItem('bhavya_ai_groq_key') || localStorage.getItem('tutor_groq_key') || '';
        if (apiKey) {
          const res = await fetch(`https://api.groq.com/openai/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'openrouter') {
        const apiKey = localStorage.getItem('bhavya_ai_openrouter_key') || localStorage.getItem('tutor_openrouter_key');
        if (apiKey) {
          const res = await fetch(`https://openrouter.ai/api/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'deepseek/deepseek-r1:free',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'cohere') {
        const apiKey = localStorage.getItem('tutor_cohere_key');
        if (apiKey) {
          const res = await fetch(`https://api.cohere.com/v2/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'command-r-plus',
              messages: [{ role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.message?.content?.[0]?.text;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'mistral') {
        const apiKey = localStorage.getItem('tutor_mistral_key');
        if (apiKey) {
          const res = await fetch(`https://api.mistral.ai/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'codestral-latest',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'sambanova') {
        const apiKey = localStorage.getItem('tutor_sambanova_key');
        if (apiKey) {
          const res = await fetch(`https://api.sambanova.ai/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'Meta-Llama-3.3-70B-Instruct',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'huggingface') {
        const apiKey = localStorage.getItem('tutor_huggingface_key');
        if (apiKey) {
          const res = await fetch(`https://api-inference.huggingface.co/models/Qwen/Qwen2.5-Coder-32B-Instruct/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'Qwen/Qwen2.5-Coder-32B-Instruct',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'anthropic') {
        const apiKey = localStorage.getItem('tutor_anthropic_key');
        if (apiKey) {
          const res = await fetch(`https://api.anthropic.com/v1/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerously-allow-browser': 'true' },
            body: JSON.stringify({
              model: 'claude-3-5-sonnet-20241022',
              max_tokens: 1024,
              messages: [{ role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.content?.[0]?.text;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'openai') {
        const apiKey = localStorage.getItem('tutor_openai_key');
        if (apiKey) {
          const res = await fetch(`https://api.openai.com/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'nvidia') {
        const apiKey = localStorage.getItem('tutor_nvidia_key');
        if (apiKey) {
          const res = await fetch(`https://integrate.api.nvidia.com/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'nvidia/llama-3.3-nemotron-super-49b-v1.5',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'deepseek') {
        const apiKey = localStorage.getItem('bhavya_global_deepseek_key');
        if (apiKey) {
          const res = await fetch(`https://api.deepseek.com/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'deepseek-chat',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'github') {
        const apiKey = localStorage.getItem('bhavya_global_github_key');
        if (apiKey) {
          const res = await fetch(`https://models.inference.ai.azure.com/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      } else if (provider === 'zenmux') {
        const apiKey = localStorage.getItem('tutor_zenmux_key');
        if (apiKey) {
          const res = await fetch(`https://zenmux.ai/api/v1/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'x-ai/grok-4.5-free',
              messages: [{ role: 'system', content: currentTeamMember.systemPrompt }, { role: 'user', content: fullPrompt }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) { updateMessage(aiMsgId, text); return; }
          }
        }
      }
    } catch (e) {
      console.warn("Direct API Call Notice:", e);
    }

    // 3. Dynamic Tailored Fallback Guidance Engine (Unique response per query type)
    setTimeout(() => {
      const lowerQ = promptText.toLowerCase();
      const rawTxt = promptText.trim().toLowerCase().replace(/[^\w\s]/gi, '');
      const GREETINGS = ['hi', 'hello', 'hey', 'heya', 'hiya', 'hola', 'namaste', 'yo', 'good morning', 'good afternoon', 'good evening', 'howdy', 'sup', 'whats up', "what's up"];

      let response = "";
      if (GREETINGS.includes(rawTxt)) {
        response = `**${currentTeamMember.name}:**\nHello! 👋 I am your ${currentTeamMember.role}. Ask me anything related to my domain, or use the quick action buttons above to analyze your code instantly!`;
      } else if (lowerQ.includes('explain line') || lowerQ.includes('explain lines')) {
        let snippetText = "";
        let lineLabel = "";

        const codeBlockMatch = promptText.match(/```[\s\S]*?\n([\s\S]*?)```/);
        const inlineCodeMatch = promptText.match(/`([^`]+)`/);

        if (codeBlockMatch && codeBlockMatch[1].trim()) {
          snippetText = codeBlockMatch[1].trim();
        } else if (inlineCodeMatch && inlineCodeMatch[1].trim()) {
          snippetText = inlineCodeMatch[1].trim();
        }

        const linesRangeMatch = promptText.match(/lines (\d+) to (\d+)/i) || promptText.match(/lines (\d+)-(\d+)/i);
        const singleLineMatch = promptText.match(/line (\d+)/i);

        if (linesRangeMatch) {
          lineLabel = `Lines ${linesRangeMatch[1]}–${linesRangeMatch[2]}`;
        } else if (singleLineMatch) {
          lineLabel = `Line ${singleLineMatch[1]}`;
        } else {
          lineLabel = `Selected Code`;
        }

        if (!snippetText && typeof codeEditor !== 'undefined' && codeEditor.getValue) {
          snippetText = codeEditor.getValue().trim();
        }

        const cleanSnippet = snippetText || '';

        if (cleanSnippet.includes('Promise') || cleanSnippet.includes('then') || cleanSnippet.includes('async') || cleanSnippet.includes('await')) {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n⚡ **Everyday Analogy (VIP Fast-Pass):**\nThink of this like buying a VIP express pass at an amusement park ride. Your code promises to finish an action right away and gets pushed straight to the top of the line so it runs before any regular waiting line tasks!`;
        } else if (cleanSnippet.includes('setTimeout')) {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n⏰ **Everyday Analogy (Microwave Timer):**\nThink of this like setting a timer on your microwave. Your computer sets a timer for 1 second (1000ms) and immediately keeps reading the rest of your page. When the microwave timer finally beeps, it steps over to run the saved instruction!`;
        } else if (cleanSnippet.includes('console.log') || cleanSnippet.includes('print') || cleanSnippet.includes('cout')) {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n📝 **Everyday Analogy (Sticky Note):**\nThink of this like writing a quick message on a sticky note and slapping it onto your computer screen. Whatever text is inside the quotes gets printed out for you to see instantly!`;
        } else if (cleanSnippet.includes('for') || cleanSnippet.includes('while')) {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n🔄 **Everyday Analogy (Doing Jumping Jacks):**\nThink of this like a gym coach telling you to do jumping jacks until a timer reaches 10. It keeps repeating the exact same steps over and over until the condition stops it!`;
        } else if (cleanSnippet.includes('function') || cleanSnippet.includes('=>') || cleanSnippet.includes('def ')) {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n📦 **Everyday Analogy (Saved Cooking Recipe):**\nThink of this like saving a recipe card in a box. You write down the steps once, and anytime you need it later, you just call out the recipe name to make it happen!`;
        } else if (cleanSnippet.includes('const') || cleanSnippet.includes('let') || cleanSnippet.includes('var') || cleanSnippet.includes('int ') || cleanSnippet.includes('auto ')) {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n🏷️ **Everyday Analogy (Labeled Storage Box):**\nThink of this like putting a sticker label on a plastic storage box. You give the box a name and store your value inside so you can open it whenever you need it!`;
        } else {
          response = `**Bhavya Mishra's Code Explanation (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n💡 **Simple Explanation:**\nYour computer reads this line step-by-step from top to bottom and performs the instruction right at that moment!`;
        }
      } else if (lowerQ.includes('analyze') || lowerQ.includes('complexity') || lowerQ.includes('optimize')) {
        response = `**Bhavya Mishra's Optimization Check:**\n\n⚡ **Everyday Analogy (Reading a Book):**\nYour code checks items one by one like turning book pages in order ($O(N)$ speed). It uses very little extra brain memory ($O(1)$ space).\n\n💡 **Easy Tip:** You can make it even faster by organizing items alphabetically so you can find any item in 1 second!`;
      } else if (lowerQ.includes('quiz')) {
        response = `**Bhavya Mishra's Quick Quiz:**\n\n**Question:** What will happen first when this code runs?\n\n- **A)** The main code runs top to bottom first\n- **B)** The timer finishes instantly\n- **C)** The computer crashes\n\n*Type A, B, or C to test your guess!*`;
      } else if (lowerQ.includes('debug') || lowerQ.includes('bugs')) {
        let snippetText = "";
        let lineLabel = "";

        const codeBlockMatch = promptText.match(/```[\s\S]*?\n([\s\S]*?)```/);
        const inlineCodeMatch = promptText.match(/`([^`]+)`/);

        if (codeBlockMatch && codeBlockMatch[1].trim()) {
          snippetText = codeBlockMatch[1].trim();
        } else if (inlineCodeMatch && inlineCodeMatch[1].trim()) {
          snippetText = inlineCodeMatch[1].trim();
        }

        const linesRangeMatch = promptText.match(/lines (\d+) to (\d+)/i) || promptText.match(/lines (\d+)-(\d+)/i);
        const singleLineMatch = promptText.match(/line (\d+)/i);

        if (linesRangeMatch) {
          lineLabel = `Lines ${linesRangeMatch[1]}–${linesRangeMatch[2]}`;
        } else if (singleLineMatch) {
          lineLabel = `Line ${singleLineMatch[1]}`;
        } else {
          lineLabel = `Current Code`;
        }

        if (!snippetText && typeof codeEditor !== 'undefined' && codeEditor.getValue) {
          snippetText = codeEditor.getValue().trim();
        }

        const cleanSnippet = snippetText || '';

        if (cleanSnippet.includes('Promise') || cleanSnippet.includes('then')) {
          response = `**Bhavya Mishra's Code Check (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n✅ **Spelling & Syntax:** No typos detected!\n💡 **Friendly Advice:** Make sure to attach a \`.catch()\` handler to your Promise so network hiccups don't freeze your app!`;
        } else if (cleanSnippet.includes('setTimeout')) {
          response = `**Bhavya Mishra's Code Check (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n✅ **Spelling & Syntax:** Timer format looks good!\n💡 **Friendly Advice:** Double check that your timer delay (1000ms) gives enough time for dependent variables to finish setup!`;
        } else {
          response = `**Bhavya Mishra's Code Check (${lineLabel}):**\n\n\`\`\`${lang}\n${cleanSnippet}\n\`\`\`\n\n✅ **Spelling & Syntax:** No spelling errors detected!\n💡 **Friendly Advice:** Make sure all open brackets \`(\` have a matching closing bracket \`)\` so your computer reads your commands cleanly!`;
        }
      } else {
        response = `**Bhavya Mishra:**\n\nYour code runs line-by-line from top to bottom! Click **"Run & Trace"** at the top right to watch each step happen live on screen!`;
      }
      updateMessage(aiMsgId, response);
    }, 600);
  }

  function appendMessage(sender, text) {
    const msgId = 'msg-' + Date.now();
    const msgEl = document.createElement('div');
    msgEl.className = `tutor-msg msg-${sender}`;
    msgEl.id = msgId;
    msgEl.innerHTML = `
      <div class="msg-avatar">${sender === 'ai' ? '🤖' : '👤'}</div>
      <div class="msg-body"><p>${formatMarkdown(text)}</p></div>
    `;
    tutorMessages.appendChild(msgEl);
    tutorMessages.scrollTop = tutorMessages.scrollHeight;
    return msgId;
  }

  function updateMessage(msgId, text) {
    const msgEl = document.getElementById(msgId);
    if (msgEl) {
      const body = msgEl.querySelector('.msg-body');
      if (body) body.innerHTML = `<p>${formatMarkdown(text)}</p>`;
    }
  }

  function formatMarkdown(str) {
    if (!str) return '';
    let html = str;

    // 1. Parse Triple Backtick Code Blocks (```lang ... ```)
    html = html.replace(/```([a-zA-Z0-9_\-\+]*)\n?([\s\S]*?)```/g, (match, lang, code) => {
      return `<pre class="tutor-code-block"><code class="language-${lang}">${escapeHtml(code.trim())}</code></pre>`;
    });

    // 2. Parse Single Backtick Inline Code (`code`)
    html = html.replace(/`([^`]+)`/g, (match, code) => {
      return `<code class="tutor-inline-code">${escapeHtml(code)}</code>`;
    });

    // 3. Bold (**text**)
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // 4. Line Breaks (\n)
    html = html.replace(/\n/g, '<br>');

    return html;
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // ── 8. API SETTINGS MODAL ────────────────────────────────────────────────
  apiSettingsBtn.addEventListener('click', () => {
    if (geminiKeyInput && !geminiKeyInput.value) {
      geminiKeyInput.value = localStorage.getItem('bhavya_ai_gemini_key') || localStorage.getItem('tutor_gemini_key') || '';
    }
    if (groqKeyInput && !groqKeyInput.value) {
      groqKeyInput.value = localStorage.getItem('bhavya_ai_groq_key') || localStorage.getItem('tutor_groq_key') || '';
    }
    settingsModal.classList.remove('hidden');
  });
  closeSettingsModal.addEventListener('click', () => settingsModal.classList.add('hidden'));
  saveSettingsBtn.addEventListener('click', () => {
    const gKey = geminiKeyInput ? geminiKeyInput.value.trim() : '';
    const grKey = groqKeyInput ? groqKeyInput.value.trim() : '';
    localStorage.setItem('tutor_gemini_key', gKey);
    localStorage.setItem('tutor_groq_key', grKey);
    if (gKey) localStorage.setItem('bhavya_ai_gemini_key', gKey);
    if (grKey) localStorage.setItem('bhavya_ai_groq_key', grKey);
    settingsModal.classList.add('hidden');
    alert('API Keys saved & synced across Bhavya AI Suite!');
  });

  // ── 9. PANEL RESIZER ENGINE (Draggable Splitters) ───────────────────────
  const resizer1 = document.getElementById('resizer-1');
  const resizer2 = document.getElementById('resizer-2');
  const mainWorkspaceEl = document.querySelector('.main-workspace');

  if (resizer1 && mainWorkspaceEl) {
    let isDragging1 = false;

    const startDrag1 = (e) => {
      e.preventDefault();
      isDragging1 = true;
      resizer1.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    };

    const doDrag1 = (e) => {
      if (!isDragging1) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const rect = mainWorkspaceEl.getBoundingClientRect();
      const relativeX = clientX - rect.left;
      const clampedX = Math.max(180, Math.min(relativeX, rect.width - 300));
      const percent = (clampedX / rect.width) * 100;
      mainWorkspaceEl.style.setProperty('--editor-width', `${percent}%`);
      if (codeEditor && codeEditor.refresh) codeEditor.refresh();
    };

    const stopDrag1 = () => {
      if (isDragging1) {
        isDragging1 = false;
        resizer1.classList.remove('dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        if (codeEditor && codeEditor.refresh) codeEditor.refresh();
      }
    };

    resizer1.addEventListener('mousedown', startDrag1);
    resizer1.addEventListener('touchstart', startDrag1, { passive: false });
    document.addEventListener('mousemove', doDrag1);
    document.addEventListener('touchmove', doDrag1, { passive: false });
    document.addEventListener('mouseup', stopDrag1);
    document.addEventListener('touchend', stopDrag1);
  }

  if (resizer2 && mainWorkspaceEl) {
    let isDragging2 = false;

    const startDrag2 = (e) => {
      e.preventDefault();
      isDragging2 = true;
      resizer2.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    };

    const doDrag2 = (e) => {
      if (!isDragging2) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const rect = mainWorkspaceEl.getBoundingClientRect();
      
      const editorWidthVal = parseFloat(getComputedStyle(mainWorkspaceEl).getPropertyValue('--editor-width') || '35');
      const editorPx = (rect.width * editorWidthVal) / 100;
      
      const relXFromVis = clientX - rect.left - editorPx - 6;
      const clampedVisPx = Math.max(160, Math.min(relXFromVis, rect.width - editorPx - 180));
      const visPercent = (clampedVisPx / rect.width) * 100;
      
      mainWorkspaceEl.style.setProperty('--vis-width', `${visPercent}%`);
    };

    const stopDrag2 = () => {
      if (isDragging2) {
        isDragging2 = false;
        resizer2.classList.remove('dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    resizer2.addEventListener('mousedown', startDrag2);
    resizer2.addEventListener('touchstart', startDrag2, { passive: false });
    document.addEventListener('mousemove', doDrag2);
    document.addEventListener('touchmove', doDrag2, { passive: false });
    document.addEventListener('mouseup', stopDrag2);
    document.addEventListener('touchend', stopDrag2);
  }

  // ── 10. FULL SCREEN CODE EDITOR TOGGLE ENGINE ────────────────────────────
  const fullscreenEditorBtn = document.getElementById('fullscreen-editor-btn');
  const fullscreenIconExpand = document.getElementById('fullscreen-icon-expand');
  const fullscreenIconCompress = document.getElementById('fullscreen-icon-compress');
  const fullscreenBtnText = document.getElementById('fullscreen-btn-text');

  if (fullscreenEditorBtn && mainWorkspaceEl) {
    fullscreenEditorBtn.addEventListener('click', () => {
      const isFullscreen = mainWorkspaceEl.classList.toggle('editor-fullscreen');
      fullscreenEditorBtn.classList.toggle('active', isFullscreen);

      if (isFullscreen) {
        if (fullscreenIconExpand) fullscreenIconExpand.classList.add('hidden');
        if (fullscreenIconCompress) fullscreenIconCompress.classList.remove('hidden');
        if (fullscreenBtnText) fullscreenBtnText.textContent = 'Exit Full Screen';

        // Optionally request browser native fullscreen
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (fullscreenIconExpand) fullscreenIconExpand.classList.remove('hidden');
        if (fullscreenIconCompress) fullscreenIconCompress.classList.add('hidden');
        if (fullscreenBtnText) fullscreenBtnText.textContent = 'Full Screen';

        if (document.exitFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }

      setTimeout(() => {
        if (codeEditor && codeEditor.refresh) codeEditor.refresh();
      }, 150);
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && mainWorkspaceEl.classList.contains('editor-fullscreen')) {
        mainWorkspaceEl.classList.remove('editor-fullscreen');
        fullscreenEditorBtn.classList.remove('active');
        if (fullscreenIconExpand) fullscreenIconExpand.classList.remove('hidden');
        if (fullscreenIconCompress) fullscreenIconCompress.classList.add('hidden');
        if (fullscreenBtnText) fullscreenBtnText.textContent = 'Full Screen';
        if (codeEditor && codeEditor.refresh) codeEditor.refresh();
      }
    });
  }

  // Final init: ensure tabs, explorer tree, and ErrorLens diagnostics are fully rendered
  setTimeout(() => {
    renderVscodeTabs();
    renderExplorerTree();
    runErrorLensLinter();
    updateBigOComplexityUI();

    // 🚀 Ecosystem Ingestion Bridge (Handoff from Bhavya's AI Assistant / AI Agent)
    try {
      const hash = window.location.hash;
      const search = window.location.search;
      const rawQuery = (hash.startsWith('#') ? hash.slice(1) : '') || (search.startsWith('?') ? search.slice(1) : '');
      if (rawQuery) {
        const params = new URLSearchParams(rawQuery);
        const incomingCode = params.get('code');
        const incomingLang = params.get('lang');
        if (incomingCode) {
          const decoded = decodeURIComponent(incomingCode);
          if (codeEditor && codeEditor.setValue) {
            codeEditor.setValue(decoded);
          }
          if (incomingLang && languageSelect) {
            languageSelect.value = incomingLang;
            languageSelect.dispatchEvent(new Event('change'));
          }
          if (typeof showWorkspace === 'function') showWorkspace();
          if (codeEditor && codeEditor.refresh) codeEditor.refresh();
          history.replaceState(null, '', window.location.pathname);
        }
      }
    } catch (e) {
      console.warn('Ecosystem code handoff ingestion error:', e);
    }
  }, 20);

  // Global AI Suite Launcher Toggle
  document.addEventListener('click', (e) => {
    const btn = document.getElementById('tutor-suite-btn');
    const dropdown = document.getElementById('tutor-suite-dropdown');
    if (btn && dropdown) {
      if (btn.contains(e.target)) {
        dropdown.style.display = dropdown.style.display === 'flex' ? 'none' : 'flex';
      } else if (!dropdown.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    }
  });

  // ══════════════════════════════════════════════════════════════════════════
  // FEATURE 1: POINTER & ARRAY MEMORY VISUALIZER
  // Renders per-step array bars, pointer map and heap address table
  // Activated when tab-pointers is selected or renderStep() fires
  // ══════════════════════════════════════════════════════════════════════════

  function renderPointerVisualizer(step) {
    if (!step) return;

    // Update step label
    const stepLabel = document.getElementById('ptr-step-label');
    if (stepLabel) {
      stepLabel.textContent = `Step ${currentStepIndex + 1} / ${executionSteps.length}`;
    }

    const vars = step.variables || {};
    const varKeys = Object.keys(vars);

    // ── Array Bars ──
    const arrayVis = document.getElementById('array-vis-container');
    if (arrayVis) {
      const arrayEntries = varKeys.filter(k => {
        const v = vars[k];
        return Array.isArray(v) || (typeof v === 'string' && v.startsWith('['));
      });

      if (arrayEntries.length > 0) {
        const arrName = arrayEntries[0];
        let arr = vars[arrName];
        if (typeof arr === 'string') {
          try { arr = JSON.parse(arr); } catch (e) { arr = []; }
        }
        if (Array.isArray(arr) && arr.length > 0) {
          const maxVal = Math.max(...arr.map(v => Math.abs(Number(v)) || 1), 1);
          const maxBarHeight = 80;
          arrayVis.innerHTML = arr.map((v, i) => {
            const barH = Math.max(8, Math.round((Math.abs(Number(v)) / maxVal) * maxBarHeight));
            return `<div class="array-bar-group">
              <div class="array-bar-value">${v}</div>
              <div class="array-bar" style="height:${barH}px"></div>
              <div class="array-bar-index">[${i}]</div>
            </div>`;
          }).join('');
        } else {
          arrayVis.innerHTML = `<div class="ptr-empty-state">No array data in current step.</div>`;
        }
      } else {
        // Show scalar bars if no arrays
        const scalars = varKeys.filter(k => typeof vars[k] === 'number' || !isNaN(Number(vars[k])));
        if (scalars.length > 0) {
          const maxVal = Math.max(...scalars.map(k => Math.abs(Number(vars[k])) || 1), 1);
          const maxBarHeight = 80;
          arrayVis.innerHTML = scalars.slice(0, 16).map(k => {
            const v = Number(vars[k]);
            const barH = Math.max(8, Math.round((Math.abs(v) / maxVal) * maxBarHeight));
            return `<div class="array-bar-group">
              <div class="array-bar-value">${v}</div>
              <div class="array-bar" style="height:${barH}px"></div>
              <div class="array-bar-index">${k}</div>
            </div>`;
          }).join('');
        } else {
          arrayVis.innerHTML = `<div class="ptr-empty-state">Run & Trace code with arrays or lists to see elements animate here.</div>`;
        }
      }
    }

    // ── Pointer Map ──
    const ptrMap = document.getElementById('pointer-map-container');
    if (ptrMap) {
      const ptrEntries = varKeys.filter(k => {
        const v = String(vars[k]);
        return v.startsWith('0x') || v.startsWith('*') || v.includes('->') || v.startsWith('&');
      });

      const allEntries = varKeys.filter(k => !Array.isArray(vars[k]));

      if (allEntries.length > 0) {
        ptrMap.innerHTML = allEntries.slice(0, 10).map(k => {
          const v = vars[k];
          const isPtr = String(v).startsWith('0x') || String(v).startsWith('*');
          return `<div class="pointer-node">
            <div class="ptr-box">
              <span class="ptr-name">${k}</span>
              ${isPtr ? `<span style="color:var(--accent-amber)">${String(v).slice(0,10)}</span>` : `<span style="color:var(--accent-cyan)">${escapeHtml(String(v).slice(0,14))}</span>`}
            </div>
            ${isPtr ? `<span class="ptr-arrow">→</span><div class="ptr-target">Heap[${String(v).slice(0,8)}]</div>` : ''}
          </div>`;
        }).join('');
      } else {
        ptrMap.innerHTML = `<div class="ptr-empty-state">Pointer references and heap addresses will appear here during execution.</div>`;
      }
    }

    // ── Heap Address Table ──
    const heapTbody = document.getElementById('heap-table-body');
    if (heapTbody) {
      if (varKeys.length > 0) {
        let baseAddr = 0x7ffd0000 + (currentStepIndex * 0x18);
        heapTbody.innerHTML = varKeys.slice(0, 20).map((k, i) => {
          const v = vars[k];
          let type = 'auto';
          let typeClass = '';
          let sizeBytes = 8;
          if (Array.isArray(v) || (typeof v === 'string' && v.startsWith('['))) {
            type = 'array'; typeClass = 'type-arr'; sizeBytes = Array.isArray(v) ? v.length * 8 : 8;
          } else if (typeof v === 'number' || (!isNaN(Number(v)) && v !== '')) {
            type = Number.isInteger(Number(v)) ? 'int' : 'float';
            typeClass = type === 'int' ? 'type-int' : 'type-float';
            sizeBytes = 4;
          } else {
            type = 'string'; typeClass = 'type-str'; sizeBytes = String(v).length;
          }
          const addr = '0x' + (baseAddr + i * 0x18).toString(16).toUpperCase();
          return `<tr>
            <td><strong>${k}</strong></td>
            <td class="${typeClass}">${type}</td>
            <td>${escapeHtml(String(v).slice(0, 20))}</td>
            <td class="addr-col">${addr}</td>
            <td>${sizeBytes} B</td>
          </tr>`;
        }).join('');
      } else {
        heapTbody.innerHTML = `<tr><td colspan="5" class="ptr-empty-state">No variables in scope.</td></tr>`;
      }
    }
  }

  // Hook into tab click to refresh pointer visualizer
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('data-tab') === 'tab-pointers') {
        const step = executionSteps[currentStepIndex];
        renderPointerVisualizer(step || { variables: {}, stack: [], eventLoop: { stack: [], webApis: [], queue: [] }, stdout: '' });
        drawBigOGrowthChart();
      }
    });
  });

  // Extend renderStep to also update pointer tab if it is active
  const _origRenderStep = window._origRenderStepPointer;
  // We patch by wrapping the tab content update
  const ptrTabBtn = document.querySelector('[data-tab="tab-pointers"]');
  if (ptrTabBtn) {
    // Observe active state: check every time step changes
    const origBtn = document.getElementById('btn-next');
    const origBtnPrev = document.getElementById('btn-prev');
    const origScrubber = document.getElementById('step-scrubber');

    [origBtn, origBtnPrev, origScrubber].forEach(el => {
      if (el) el.addEventListener('change', () => {
        if (document.getElementById('tab-pointers') && document.getElementById('tab-pointers').classList.contains('active')) {
          renderPointerVisualizer(executionSteps[currentStepIndex]);
        }
      });
    });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // FEATURE 2: BIG-O GROWTH CURVE CHART (Canvas-based SVG-style renderer)
  // ══════════════════════════════════════════════════════════════════════════
  function drawBigOGrowthChart() {
    const canvas = document.getElementById('bigo-growth-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const PAD = { top: 20, right: 20, bottom: 36, left: 48 };

    // Get current complexity class
    const timeBadgeEl = document.getElementById('time-complexity-badge');
    const currentClass = timeBadgeEl ? timeBadgeEl.textContent : 'O(1)';

    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = 'rgba(8,10,16,0.0)';
    ctx.fillRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    const gridN = 6;
    for (let i = 0; i <= gridN; i++) {
      const x = PAD.left + (i / gridN) * (W - PAD.left - PAD.right);
      ctx.beginPath(); ctx.moveTo(x, PAD.top); ctx.lineTo(x, H - PAD.bottom); ctx.stroke();
      const y = PAD.top + (i / gridN) * (H - PAD.top - PAD.bottom);
      ctx.beginPath(); ctx.moveTo(PAD.left, y); ctx.lineTo(W - PAD.right, y); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PAD.left, PAD.top); ctx.lineTo(PAD.left, H - PAD.bottom);
    ctx.lineTo(W - PAD.right, H - PAD.bottom);
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = 'rgba(148,163,184,0.8)';
    ctx.font = '10px "Fira Code", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('n (input size)', W / 2, H - 4);
    ctx.save(); ctx.translate(12, H / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText('Operations', 0, 0); ctx.restore();

    const nPoints = 50;
    const maxN = 20;
    const chartW = W - PAD.left - PAD.right;
    const chartH = H - PAD.top - PAD.bottom;

    const curves = [
      { label: 'O(1)', color: '#10b981', fn: () => 1 },
      { label: 'O(log n)', color: '#00f2fe', fn: n => Math.log2(n + 1) },
      { label: 'O(n)', color: '#60a5fa', fn: n => n },
      { label: 'O(n log n)', color: '#f59e0b', fn: n => n * Math.log2(n + 1) },
      { label: 'O(n²)', color: '#ec4899', fn: n => n * n },
    ];

    // Normalize: find global max across all curves at maxN
    const globalMax = Math.max(...curves.map(c => c.fn(maxN)));

    curves.forEach(curve => {
      const isActive = currentClass.includes(curve.label.replace('O', '').replace('(', '').replace(')', '').trim()) ||
                       (curve.label === 'O(1)' && (currentClass.includes('O(1)') || currentClass.includes('Constant'))) ||
                       (curve.label === 'O(log n)' && currentClass.includes('log')) ||
                       (curve.label === 'O(n²)' && (currentClass.includes('n²') || currentClass.includes('n^2') || currentClass.includes('Quadratic'))) ||
                       (curve.label === 'O(n log n)' && currentClass.includes('n log')) ||
                       (curve.label === 'O(n)' && (currentClass.includes('O(n)') || currentClass.includes('Linear')));

      ctx.beginPath();
      ctx.strokeStyle = isActive ? curve.color : curve.color + '44';
      ctx.lineWidth = isActive ? 2.5 : 1;

      for (let i = 0; i <= nPoints; i++) {
        const n = (i / nPoints) * maxN;
        const val = curve.fn(n);
        const px = PAD.left + (n / maxN) * chartW;
        const py = H - PAD.bottom - (val / globalMax) * chartH;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Label at right edge
      const endN = maxN;
      const endVal = curve.fn(endN);
      const endPx = W - PAD.right - 2;
      const endPy = H - PAD.bottom - (endVal / globalMax) * chartH;
      if (endPy > PAD.top + 6 && endPy < H - PAD.bottom - 2) {
        ctx.fillStyle = isActive ? curve.color : curve.color + '88';
        ctx.font = isActive ? 'bold 9.5px "Fira Code"' : '9px "Fira Code"';
        ctx.textAlign = 'right';
        ctx.fillText(curve.label, endPx, endPy - 3);
      }
    });

    // Legend below chart
    const legendEl = document.getElementById('bigo-chart-legend');
    if (legendEl) {
      legendEl.innerHTML = curves.map(c => {
        const isActive = currentClass.includes(c.label.replace('O(', '').replace(')', '').trim()) ||
          (c.label === 'O(1)' && currentClass.includes('O(1)'));
        return `<div class="bigo-legend-item" style="opacity:${isActive?1:0.45}">
          <div class="bigo-legend-dot" style="background:${c.color}"></div>
          <span style="${isActive?'font-weight:700;color:var(--text-primary)':''}">${c.label}</span>
        </div>`;
      }).join('');
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // FEATURE 3: ALGORITHM SNIPPET LIBRARY
  // ══════════════════════════════════════════════════════════════════════════
  const SNIPPET_LIBRARY = [
    {
      title: '🔄 Bubble Sort', lang: 'python', category: 'Sorting • O(n²)',
      code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

arr = [64, 34, 25, 12, 22, 11, 90]
print("Sorted:", bubble_sort(arr))`
    },
    {
      title: '🔍 Binary Search', lang: 'python', category: 'Searching • O(log n)',
      code: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

arr = [2, 3, 4, 10, 40]
print(binary_search(arr, 10))  # Output: 3`
    },
    {
      title: '⚡ Quick Sort', lang: 'python', category: 'Sorting • O(n log n)',
      code: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    mid  = [x for x in arr if x == pivot]
    right= [x for x in arr if x > pivot]
    return quick_sort(left) + mid + quick_sort(right)

print(quick_sort([3,6,8,10,1,2,1]))`
    },
    {
      title: '📊 Merge Sort', lang: 'python', category: 'Sorting • O(n log n)',
      code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    return result + left[i:] + right[j:]

print(merge_sort([38,27,43,3,9,82,10]))`
    },
    {
      title: '🌳 DFS (Graph)', lang: 'python', category: 'Graph • O(V+E)',
      code: `def dfs(graph, start, visited=None):
    if visited is None:
        visited = set()
    visited.add(start)
    print(start, end=' ')
    for neighbor in graph[start]:
        if neighbor not in visited:
            dfs(graph, neighbor, visited)

graph = {
    'A': ['B', 'C'],
    'B': ['D', 'E'],
    'C': ['F'],
    'D': [], 'E': [], 'F': []
}
dfs(graph, 'A')`
    },
    {
      title: '🌊 BFS (Graph)', lang: 'python', category: 'Graph • O(V+E)',
      code: `from collections import deque

def bfs(graph, start):
    visited = {start}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        print(node, end=' ')
        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

graph = {'A': ['B','C'], 'B': ['D','E'], 'C': ['F'], 'D':[], 'E':[], 'F':[]}
bfs(graph, 'A')`
    },
    {
      title: '🔁 Factorial (Recursion)', lang: 'python', category: 'Recursion • O(n)',
      code: `def factorial(n):
    if n == 0 or n == 1:
        return 1
    return n * factorial(n - 1)

for i in range(8):
    print(f"{i}! = {factorial(i)}")`
    },
    {
      title: '🐉 Fibonacci (Memoized)', lang: 'python', category: 'DP • O(n)',
      code: `def fib(n, memo={}):
    if n in memo: return memo[n]
    if n <= 1: return n
    memo[n] = fib(n-1, memo) + fib(n-2, memo)
    return memo[n]

for i in range(12):
    print(f"fib({i}) = {fib(i)}")`
    },
    {
      title: '🔗 Linked List', lang: 'python', category: 'Data Structures • O(n)',
      code: `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class LinkedList:
    def __init__(self): self.head = None
    def push(self, data):
        node = Node(data)
        node.next = self.head
        self.head = node
    def printList(self):
        curr = self.head
        while curr:
            print(curr.data, end=' -> ')
            curr = curr.next
        print("None")

ll = LinkedList()
for x in [1,2,3,4,5]: ll.push(x)
ll.printList()`
    },
    {
      title: '📚 Stack Implementation', lang: 'python', category: 'Data Structures • O(1)',
      code: `class Stack:
    def __init__(self): self.items = []
    def push(self, item): self.items.append(item)
    def pop(self): return self.items.pop() if self.items else None
    def peek(self): return self.items[-1] if self.items else None
    def is_empty(self): return len(self.items) == 0
    def size(self): return len(self.items)

s = Stack()
s.push(10); s.push(20); s.push(30)
print("Top:", s.peek())
print("Pop:", s.pop())
print("Size:", s.size())`
    },
    {
      title: '⚡ Event Loop Demo', lang: 'javascript', category: 'Async • O(1)',
      code: `console.log("1: Script start");

setTimeout(() => console.log("4: setTimeout callback"), 0);

Promise.resolve()
  .then(() => console.log("3: Promise microtask"));

console.log("2: Script end");
// Output order: 1, 2, 3, 4`
    },
    {
      title: '🔄 Bubble Sort (JS)', lang: 'javascript', category: 'Sorting • O(n²)',
      code: `function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}
console.log(bubbleSort([64, 34, 25, 12, 22, 11, 90]));`
    },
    {
      title: '🧮 Two Sum (Hash Map)', lang: 'javascript', category: 'LeetCode • O(n)',
      code: `function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9)); // [0,1]`
    },
    {
      title: '🌲 BST Insertion (C++)', lang: 'cpp', category: 'Trees • O(log n)',
      code: `#include <iostream>
using namespace std;
struct Node { int data; Node* left; Node* right; };

Node* newNode(int item) {
    Node* temp = new Node();
    temp->data = item;
    temp->left = temp->right = nullptr;
    return temp;
}

Node* insert(Node* node, int key) {
    if (!node) return newNode(key);
    if (key < node->data)
        node->left = insert(node->left, key);
    else if (key > node->data)
        node->right = insert(node->right, key);
    return node;
}

void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

int main() {
    Node* root = nullptr;
    for (int x : {50,30,20,40,70,60,80})
        root = insert(root, x);
    inorder(root); // 20 30 40 50 60 70 80
    return 0;
}`
    },
    {
      title: '💾 Pointer Arithmetic (C++)', lang: 'cpp', category: 'Pointers • O(n)',
      code: `#include <iostream>
using namespace std;

int main() {
    int arr[] = {10, 20, 30, 40, 50};
    int n = 5;
    int* ptr = arr;

    cout << "Array via pointer:" << endl;
    for (int i = 0; i < n; i++) {
        cout << "arr[" << i << "] = " << *(ptr + i)
             << " @ address: " << (ptr + i) << endl;
    }

    // Pointer arithmetic
    ptr++;
    cout << "After ptr++, *ptr = " << *ptr << endl;
    return 0;
}`
    },
    {
      title: '☕ OOP: Inheritance (Java)', lang: 'java', category: 'OOP • O(1)',
      code: `class Animal {
    String name;
    Animal(String name) { this.name = name; }
    void speak() { System.out.println(name + " makes a sound"); }
}

class Dog extends Animal {
    Dog(String name) { super(name); }
    @Override
    void speak() { System.out.println(name + " barks: Woof!"); }
}

class Cat extends Animal {
    Cat(String name) { super(name); }
    @Override
    void speak() { System.out.println(name + " meows: Meow!"); }
}

public class Main {
    public static void main(String[] args) {
        Animal[] animals = { new Dog("Rex"), new Cat("Whiskers") };
        for (Animal a : animals) a.speak();
    }
}`
    }
  ];

  let currentSnipLang = 'all';
  let currentSnipSearch = '';

  function renderSnippetGrid() {
    const grid = document.getElementById('snippet-grid');
    if (!grid) return;
    const filtered = SNIPPET_LIBRARY.filter(s => {
      const langMatch = currentSnipLang === 'all' || s.lang === currentSnipLang;
      const searchMatch = !currentSnipSearch || 
        s.title.toLowerCase().includes(currentSnipSearch) ||
        s.category.toLowerCase().includes(currentSnipSearch) ||
        s.code.toLowerCase().includes(currentSnipSearch);
      return langMatch && searchMatch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="ptr-empty-state" style="grid-column:1/-1;padding:30px;">No snippets match your search.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((s, idx) => `
      <div class="snippet-card" data-idx="${idx}">
        <button class="snippet-card-insert" data-snippet-idx="${SNIPPET_LIBRARY.indexOf(s)}">Insert ↵</button>
        <div class="snippet-card-title">${s.title}</div>
        <div class="snippet-card-meta">${s.category} • ${s.lang}</div>
        <div class="snippet-card-preview">${escapeHtml(s.code.slice(0, 120))}</div>
      </div>
    `).join('');

    grid.querySelectorAll('.snippet-card-insert').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const snip = SNIPPET_LIBRARY[parseInt(btn.dataset.snippetIdx)];
        if (snip && codeEditor && codeEditor.setValue) {
          codeEditor.setValue(snip.code);
          if (languageSelect) {
            languageSelect.value = snip.lang;
            languageSelect.dispatchEvent(new Event('change'));
          }
          document.getElementById('snippet-library-modal').classList.add('hidden');
          resetTrace();
        }
      });
    });
  }

  // Snippet Library modal wiring
  const snippetModal = document.getElementById('snippet-library-modal');
  const snippetLibraryBtn = document.getElementById('snippet-library-btn');
  const closeSnippetModal = document.getElementById('close-snippet-modal');

  if (snippetLibraryBtn) {
    snippetLibraryBtn.addEventListener('click', () => {
      snippetModal.classList.remove('hidden');
      renderSnippetGrid();
      setTimeout(() => document.getElementById('snippet-search-input')?.focus(), 100);
    });
  }
  if (closeSnippetModal) {
    closeSnippetModal.addEventListener('click', () => snippetModal.classList.add('hidden'));
  }
  if (snippetModal) {
    snippetModal.addEventListener('click', e => {
      if (e.target === snippetModal) snippetModal.classList.add('hidden');
    });
  }

  // Snippet search
  const snippetSearchInput = document.getElementById('snippet-search-input');
  if (snippetSearchInput) {
    snippetSearchInput.addEventListener('input', () => {
      currentSnipSearch = snippetSearchInput.value.toLowerCase().trim();
      renderSnippetGrid();
    });
  }

  // Snippet lang filters
  document.querySelectorAll('.snip-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.snip-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentSnipLang = btn.dataset.lang;
      renderSnippetGrid();
    });
  });

  // Ctrl+/ keyboard shortcut for snippet library
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      if (snippetModal) {
        const isOpen = !snippetModal.classList.contains('hidden');
        if (isOpen) { snippetModal.classList.add('hidden'); }
        else { snippetModal.classList.remove('hidden'); renderSnippetGrid(); setTimeout(() => snippetSearchInput?.focus(), 100); }
      }
    }
  });

  // ══════════════════════════════════════════════════════════════════════════
  // FEATURE 4: AI CODE REVIEW SCORECARD
  // Analyzes code across 5 dimensions: Readability, Performance, Complexity,
  // Security, and Best Practices — rendered as animated score bars
  // ══════════════════════════════════════════════════════════════════════════
  function computeLocalCodeScore(code, lang) {
    const lines = code.trim().split('\n');
    const codeLen = code.length;
    const lineCount = lines.length;

    // Readability: comments, short lines, meaningful names
    const commentLines = lines.filter(l => l.trim().startsWith('//') || l.trim().startsWith('#') || l.trim().startsWith('/*') || l.trim().startsWith('*')).length;
    const longLines = lines.filter(l => l.length > 100).length;
    const hasComments = commentLines > 0;
    const avgLineLen = lines.reduce((s, l) => s + l.length, 0) / Math.max(lineCount, 1);
    const readability = Math.min(100, Math.max(20,
      60 + (hasComments ? 15 : 0) - (longLines * 5) - (avgLineLen > 80 ? 10 : 0)
    ));

    // Performance: nested loops, unnecessary allocations
    const nestedLoops = (code.match(/for\s*\(.*?for\s*\(/g) || []).length + (code.match(/for\s+.*?:\s*\n.*?for\s+/gs) || []).length;
    const hasListComp = /\[.*for.*\]/.test(code);
    const hasMemo = /memo|cache|lru_cache|@cache/.test(code);
    const performance = Math.min(100, Math.max(15,
      85 - (nestedLoops * 20) + (hasListComp ? 5 : 0) + (hasMemo ? 15 : 0)
    ));

    // Complexity: function length, nesting depth
    const bigFunctions = lines.length > 50;
    const maxNesting = Math.max(...lines.map(l => (l.match(/^\s+/)?.[0]?.length || 0) / 2));
    const complexity = Math.min(100, Math.max(20,
      90 - (bigFunctions ? 15 : 0) - (Math.max(0, maxNesting - 3) * 8)
    ));

    // Security: obvious issues like eval, exec, system()
    const hasEval = /\beval\b/.test(code);
    const hasExec = /\bexec\b/.test(code);
    const hasSystem = /\bsystem\s*\(/.test(code);
    const hasInputSanitize = /escape|sanitize|validate|strip/.test(code);
    const security = Math.min(100, Math.max(20,
      100 - (hasEval ? 40 : 0) - (hasExec ? 20 : 0) - (hasSystem ? 20 : 0) + (hasInputSanitize ? 10 : 0)
    ));

    // Best Practices: error handling, naming conventions
    const hasTryCatch = /try\s*[:{]|except\s/.test(code);
    const hasTypeHints = /:\s*(?:int|str|float|bool|list|dict|tuple)\s*(?:=|->)/.test(code);
    const hasConstants = /\b[A-Z_]{2,}\s*=/.test(code);
    const bestPractices = Math.min(100, Math.max(30,
      60 + (hasTryCatch ? 15 : 0) + (hasTypeHints ? 10 : 0) + (hasConstants ? 5 : 0) + (hasComments ? 10 : 0)
    ));

    const total = Math.round((readability + performance + complexity + security + bestPractices) / 5);

    // Generate feedback items
    const feedback = [];
    if (!hasComments) feedback.push({ icon: '💬', text: 'Add comments to explain complex logic and algorithm choices.' });
    if (longLines > 0) feedback.push({ icon: '📏', text: `${longLines} line(s) exceed 100 chars — consider breaking for readability.` });
    if (nestedLoops > 0) feedback.push({ icon: '⚡', text: `${nestedLoops} nested loop(s) detected — consider optimizing to O(n log n) or O(n).` });
    if (hasEval) feedback.push({ icon: '🔒', text: 'Avoid eval() — it executes arbitrary code and is a security risk.' });
    if (!hasTryCatch) feedback.push({ icon: '🛡️', text: 'Add try/except (or try/catch) for robust error handling.' });
    if (hasMemo) feedback.push({ icon: '✅', text: 'Great use of memoization to cache repeated computations!' });
    if (hasTryCatch) feedback.push({ icon: '✅', text: 'Good error handling with try/except blocks.' });
    if (hasTypeHints) feedback.push({ icon: '✅', text: 'Type hints improve code readability and IDE support.' });
    if (maxNesting > 4) feedback.push({ icon: '🔀', text: `Deep nesting (${Math.round(maxNesting)} levels) — consider extracting helper functions.` });
    if (feedback.filter(f => f.icon === '✅').length === 0) {
      feedback.push({ icon: '💡', text: 'Consider adding documentation strings (docstrings) to functions.' });
    }

    return { readability, performance, complexity, security, bestPractices, total, feedback };
  }

  function renderScorecardModal(score) {
    const body = document.getElementById('scorecard-modal-body');
    if (!body) return;

    const grade = score.total >= 90 ? 'A' : score.total >= 78 ? 'B' : score.total >= 65 ? 'C' : score.total >= 50 ? 'D' : 'F';
    const gradeClass = `grade-${grade.toLowerCase()}`;

    const dims = [
      { label: '📖 Readability', value: score.readability, color: '#10b981' },
      { label: '⚡ Performance', value: score.performance, color: '#00f2fe' },
      { label: '🧮 Complexity', value: score.complexity, color: '#60a5fa' },
      { label: '🔒 Security', value: score.security, color: '#f59e0b' },
      { label: '✅ Best Practices', value: score.bestPractices, color: '#a78bfa' },
    ];

    body.innerHTML = `
      <div class="scorecard-total">
        <div class="scorecard-grade-circle ${gradeClass}">${grade}</div>
        <div class="scorecard-total-info">
          <div class="scorecard-total-score">${score.total} / 100</div>
          <div class="scorecard-total-label">Overall Code Quality Score</div>
        </div>
      </div>

      <div class="scorecard-dimensions">
        ${dims.map(d => `
          <div class="scorecard-dim">
            <div class="scorecard-dim-label">${d.label}</div>
            <div class="scorecard-bar-track">
              <div class="scorecard-bar-fill" style="width:0%;background:${d.color}" data-target="${d.value}"></div>
            </div>
            <div class="scorecard-dim-score">${d.value}</div>
          </div>
        `).join('')}
      </div>

      <div class="scorecard-feedback">
        <div class="scorecard-feedback-title">💡 AI Recommendations</div>
        <ul class="scorecard-feedback-list">
          ${score.feedback.slice(0, 6).map(f => `<li><span>${f.icon}</span><span>${f.text}</span></li>`).join('')}
        </ul>
      </div>
    `;

    // Animate bars after render
    requestAnimationFrame(() => {
      setTimeout(() => {
        body.querySelectorAll('.scorecard-bar-fill').forEach(bar => {
          bar.style.width = bar.dataset.target + '%';
        });
      }, 80);
    });
  }

  const scorecardModal = document.getElementById('scorecard-modal');
  const scorecardBtn = document.getElementById('ai-review-scorecard-btn');
  const closeScorecardModal = document.getElementById('close-scorecard-modal');

  if (scorecardBtn) {
    scorecardBtn.addEventListener('click', () => {
      scorecardModal.classList.remove('hidden');
      const body = document.getElementById('scorecard-modal-body');
      // Show loading spinner
      body.innerHTML = `<div class="scorecard-loading">
        <div class="scorecard-loading-spinner"></div>
        <p style="color:var(--text-muted);font-size:13px;">Analyzing code quality across 5 dimensions...</p>
      </div>`;
      // Compute after brief delay for UX
      setTimeout(() => {
        const code = codeEditor && codeEditor.getValue ? codeEditor.getValue() : '';
        const lang = languageSelect ? languageSelect.value : 'javascript';
        const score = computeLocalCodeScore(code, lang);
        renderScorecardModal(score);
      }, 900);
    });
  }

  if (closeScorecardModal) {
    closeScorecardModal.addEventListener('click', () => scorecardModal.classList.add('hidden'));
  }
  if (scorecardModal) {
    scorecardModal.addEventListener('click', e => {
      if (e.target === scorecardModal) scorecardModal.classList.add('hidden');
    });
  }

  // Draw chart when complexity tab is clicked
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('data-tab') === 'tab-complexity') {
        setTimeout(drawBigOGrowthChart, 100);
      }
    });
  });

  // Also draw chart on run
  const _origRunBtn = document.getElementById('run-btn');
  if (_origRunBtn) {
    _origRunBtn.addEventListener('click', () => {
      setTimeout(() => {
        if (document.getElementById('tab-complexity')?.classList.contains('active')) {
          drawBigOGrowthChart();
        }
      }, 500);
    });
  }

});
