const keys = {
  geminiKey: process.env.GEMINI_API_KEY || process.env.Gemini_Key || "",
  groqKey: process.env.GROQ_API_KEY || process.env.Groq_Key || "",
  openRouterKey: process.env.OPENROUTER_API_KEY || process.env.OpenRouter_Key || "",
  cohereKey: process.env.COHERE_API_KEY || process.env.Cohere_Key || "",
  huggingFaceKey: process.env.HUGGINGFACE_API_KEY || process.env.HuggingFace_Key || "",
  mistralKey: process.env.MISTRAL_API_KEY || process.env.Mistral_Key || "",
  sambaNovaKey: process.env.SAMBANOVA_API_KEY || process.env.SambaNova_Key || "",
  zenMuxKey: process.env.ZENMUX_API_KEY || process.env.Zenmux_Key || process.env.ZenMux_Key || "",
  nvidiaKey: process.env.NVIDIA_API_KEY || process.env.NVIDIA_Key || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || process.env.Anthropic_Key || "",
  openaiKey: process.env.OPENAI_API_KEY || process.env.OpenAI_Key || "",
  deepseekKey: process.env.DEEPSEEK_API_KEY || process.env.DeepSeek_Key || "",
  githubKey: process.env.GITHUB_API_KEY || process.env.GitHub_Key || ""
};

export const config = {
  runtime: 'edge'
};

const PROVIDER_TARGETS = {
  groq: { host: 'https://api.groq.com', prefix: '' },
  openrouter: { host: 'https://openrouter.ai', prefix: '' },
  cohere: { host: 'https://api.cohere.com', prefix: '' },
  mistral: { host: 'https://api.mistral.ai', prefix: '' },
  sambanova: { host: 'https://api.sambanova.ai', prefix: '' },
  huggingface: { host: 'https://router.huggingface.co', prefix: '' },
  zenmux: { host: 'https://zenmux.ai', prefix: '' },
  nvidia: { host: 'https://integrate.api.nvidia.com', prefix: '/v1' },
  anthropic: { host: 'https://api.anthropic.com', prefix: '' },
  openai: { host: 'https://api.openai.com', prefix: '/v1' },
  deepseek: { host: 'https://api.deepseek.com', prefix: '' },
  github: { host: 'https://models.inference.ai.azure.com', prefix: '' },
  gemini: { host: 'https://generativelanguage.googleapis.com', prefix: '' }
};

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, PUT, DELETE',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key, anthropic-version'
      }
    });
  }

  const url = new URL(req.url);
  let provider = url.searchParams.get('provider')?.toLowerCase();
  let endpoint = url.searchParams.get('endpoint');

  if (!provider) {
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'api' && parts.length >= 2) {
      provider = parts[1].toLowerCase();
      endpoint = parts.slice(2).join('/');
    }
  }

  const targetConfig = PROVIDER_TARGETS[provider];
  if (!targetConfig) {
    return new Response(JSON.stringify({ error: `Unsupported provider: ${provider}` }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const cleanEndpoint = (endpoint || '').replace(/^\/+/, '');
  const targetUrl = targetConfig.host + targetConfig.prefix + '/' + cleanEndpoint;

  const cleanHeaders = new Headers();
  const providerKeys = {
    groq: process.env.GROQ_API_KEY || keys.groqKey,
    openrouter: process.env.OPENROUTER_API_KEY || keys.openRouterKey,
    cohere: process.env.COHERE_API_KEY || keys.cohereKey,
    mistral: process.env.MISTRAL_API_KEY || keys.mistralKey,
    sambanova: process.env.SAMBANOVA_API_KEY || keys.sambaNovaKey,
    huggingface: process.env.HUGGINGFACE_API_KEY || keys.huggingFaceKey,
    zenmux: process.env.ZENMUX_API_KEY || keys.zenMuxKey,
    nvidia: process.env.NVIDIA_API_KEY || keys.nvidiaKey,
    anthropic: process.env.ANTHROPIC_API_KEY || keys.anthropicKey,
    openai: process.env.OPENAI_API_KEY || keys.openaiKey,
    gemini: process.env.GEMINI_API_KEY || keys.geminiKey,
    deepseek: process.env.DEEPSEEK_API_KEY || keys.deepseekKey,
    github: process.env.GITHUB_API_KEY || keys.githubKey
  };

  const clientAuth = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || req.headers.get('x-api-key');
  const activeKey = (clientAuth && clientAuth.length > 15 && clientAuth !== 'test_key') ? clientAuth : providerKeys[provider];

  if (activeKey) {
    if (provider === 'anthropic') {
      cleanHeaders.set('x-api-key', activeKey);
    } else if (provider === 'gemini') {
      cleanHeaders.set('x-goog-api-key', activeKey);
    } else {
      cleanHeaders.set('authorization', `Bearer ${activeKey}`);
    }
  }

  const contentType = req.headers.get('content-type');
  if (contentType) cleanHeaders.set('content-type', contentType);
  cleanHeaders.set('accept', 'application/json');
  cleanHeaders.set('user-agent', 'Mozilla/5.0');
  if (provider === 'anthropic') cleanHeaders.set('anthropic-version', '2023-06-01');

  try {
    const fetchOptions = {
      method: req.method,
      headers: cleanHeaders,
      signal: req.signal
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      fetchOptions.body = req.body;
      fetchOptions.duplex = 'half';
    }

    const upstreamRes = await fetch(targetUrl, fetchOptions);
    const resHeaders = new Headers();
    upstreamRes.headers.forEach((val, key) => {
      const k = key.toLowerCase();
      if (!['content-encoding', 'transfer-encoding', 'connection', 'keep-alive', 'set-cookie'].includes(k)) {
        resHeaders.set(key, val);
      }
    });
    resHeaders.set('Access-Control-Allow-Origin', '*');
    resHeaders.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    resHeaders.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      headers: resHeaders
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Proxy Request Failed', details: err.message }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
