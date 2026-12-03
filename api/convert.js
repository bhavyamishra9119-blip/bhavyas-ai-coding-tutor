const keys = {
  groqKey: process.env.GROQ_API_KEY || process.env.Groq_Key || "",
  mistralKey: process.env.MISTRAL_API_KEY || process.env.Mistral_Key || "",
  sambaNovaKey: process.env.SAMBANOVA_API_KEY || process.env.SambaNova_Key || "",
  openRouterKey: process.env.OPENROUTER_API_KEY || process.env.OpenRouter_Key || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || process.env.Anthropic_Key || "",
  geminiKey: process.env.GEMINI_API_KEY || process.env.Gemini_Key || ""
};

export const config = {
  runtime: 'edge'
};

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'POST required' }), { status: 405, headers: { 'Content-Type': 'application/json' } });
  }

  try {
    const { code, sourceLang, targetLang } = await req.json();

    if (!code || !code.trim()) {
      return new Response(JSON.stringify({ error: 'Code is required' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const sLang = (sourceLang || 'cpp').toUpperCase();
    const tLang = (targetLang || 'python').toUpperCase();

    const systemPrompt = "You are a world-class principal compiler engineer and polyglot software architect. " +
      "Your mission is to perform an EXPERT-LEVEL, PRODUCTION-GRADE translation of complex algorithms, advanced data structures, " +
      "concurrency/asynchrony patterns, memory models, and object-oriented architectures from " + sLang + " into idiomatic " + tLang + ".\n\n" +
      "EXPERT COMPILATION & TRANSLATION RULES:\n" +
      "1. ALGORITHMIC INTEGRITY: Guarantee 100% mathematical and logical equivalence. Maintain time complexity O(N log N, etc.) and optimal space complexity.\n" +
      "2. ADVANCED DATA STRUCTURE EQUIVALENCE:\n" +
      "   - Maps/Sets: Convert std::map/std::unordered_map/HashMap/Dictionary/dict/BTreeMap cleanly with equivalent hashing and sorting semantics.\n" +
      "   - Heaps/Queues: Convert std::priority_queue, heapq (handling min/max tuple inversions), PriorityQueue, container/heap, or BinaryHeap.\n" +
      "   - Trees/Graphs/Disjoint Sets: Fully preserve node structures, adjacency lists, union-find with path compression & rank, segment trees, and DP tables.\n" +
      "3. MEMORY & RESOURCE MANAGEMENT:\n" +
      "   - Translate raw pointers, smart pointers (std::unique_ptr, std::shared_ptr, RAII) into safe idiomatic ownership (Rust Box/Arc/Mutex, Go GC/pointers, Java/C#/Python GC).\n" +
      "   - Properly translate resource lifecycles using with/using/try-with-resources/defer/RAII destructors.\n" +
      "4. CONCURRENCY & ASYNCHRONOUS TRANSLATION:\n" +
      "   - Correctly translate between Promises/async-await (JS/TS), asyncio/tasks (Python), Goroutines/channels (Go), Threads/CompletableFuture/Virtual Threads (Java), std::thread/std::async (C++), and async/Task (C#).\n" +
      "5. OOP, GENERICS & TYPE SYSTEMS:\n" +
      "   - Convert classes, abstract methods, interfaces, traits, operator overloading, templates, generic constraints, records/dataclasses, and lambdas/closures into the target language's native paradigms.\n" +
      "6. FORMATTING & CLEANLINESS:\n" +
      "   - Output ONLY the fully functional, converted code inside a single markdown code fence.\n" +
      "   - Preserve all meaningful comments and add brief inline notes for non-trivial idiomatic adaptations.\n" +
      "   - NO conversational filler outside the code block.";

    const userPrompt = "Convert the following hard/expert-level " + sLang + " code into production-grade " + tLang + ":\n\n" +
      "```" + sourceLang + "\n" +
      code + "\n" +
      "```";

    let convertedCode = null;
    let usedProvider = 'Groq Llama 3.3 70B';

    // 1. Primary: Groq Llama 3.3 70B (Ultra-fast, deterministic precision)
    try {
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + keys.groqKey
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.05,
          max_tokens: 8192,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });

      if (groqRes.ok) {
        const data = await groqRes.json();
        convertedCode = data.choices?.[0]?.message?.content;
        usedProvider = 'Groq Llama 3.3 70B';
      }
    } catch(e) {
      console.warn('Groq convert fallback:', e.message);
    }

    // 2. Secondary: Mistral Codestral (Specialized frontier coding model)
    if (!convertedCode) {
      try {
        const mistralRes = await fetch('https://api.mistral.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.mistralKey
          },
          body: JSON.stringify({
            model: 'codestral-latest',
            temperature: 0.05,
            max_tokens: 8192,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ]
          })
        });

        if (mistralRes.ok) {
          const data = await mistralRes.json();
          convertedCode = data.choices?.[0]?.message?.content;
          usedProvider = 'Mistral Codestral';
        }
      } catch(e) {
        console.warn('Mistral convert fallback:', e.message);
      }
    }

    // 3. Tertiary: OpenRouter DeepSeek-R1 / DeepSeek-V3
    if (!convertedCode) {
      try {
        const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.openRouterKey
          },
          body: JSON.stringify({
            model: 'deepseek/deepseek-r1:free',
            temperature: 0.1,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ]
          })
        });

        if (orRes.ok) {
          const data = await orRes.json();
          convertedCode = data.choices?.[0]?.message?.content;
          usedProvider = 'DeepSeek R1';
        }
      } catch(e) {}
    }

    // 4. Quaternary: SambaNova Llama 3.3 70B
    if (!convertedCode) {
      try {
        const snRes = await fetch('https://api.sambanova.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + keys.sambaNovaKey
          },
          body: JSON.stringify({
            model: 'Meta-Llama-3.3-70B-Instruct',
            temperature: 0.05,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt }
            ]
          })
        });

        if (snRes.ok) {
          const data = await snRes.json();
          convertedCode = data.choices?.[0]?.message?.content;
          usedProvider = 'SambaNova Llama 3.3';
        }
      } catch(e) {}
    }

    // 5. Quinary: Anthropic Claude 3.5 / 3.7 Sonnet
    if (!convertedCode) {
      try {
        const anthRes = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': keys.anthropicKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-7-sonnet-20250219',
            max_tokens: 4096,
            system: systemPrompt,
            messages: [{ role: 'user', content: userPrompt }]
          })
        });

        if (anthRes.ok) {
          const data = await anthRes.json();
          convertedCode = data.content?.[0]?.text;
          usedProvider = 'Anthropic Claude';
        }
      } catch(e) {}
    }

    if (!convertedCode) {
      return new Response(JSON.stringify({ error: 'All code compilation engines were temporarily busy. Please retry.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    // Clean code extraction
    let cleanCode = convertedCode;
    const match = cleanCode.match(/```(?:[a-zA-Z0-9_\-\+]*)?\n([\s\S]*?)```/);
    if (match && match[1]) {
      cleanCode = match[1].trim();
    } else {
      cleanCode = cleanCode.replace(/```[a-zA-Z0-9_\-\+]*\n?/g, '').replace(/```/g, '').trim();
    }

    return new Response(JSON.stringify({
      success: true,
      code: cleanCode,
      sourceLang,
      targetLang,
      provider: usedProvider
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch(err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}
