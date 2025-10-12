import axios from "axios";

export type AIProvider = "Gemini" | "OpenAI" | "Groq" | "Crebas" | "Other";

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
  customPrompt: string;
  baseUrl?: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
}

const DEFAULT_PROMPT =
  "Explain the reasoning and logic behind solving this problem, but do not provide actual code.";

const PROVIDER_ENDPOINTS: Record<AIProvider, string> = {
  Gemini: "https://generativelanguage.googleapis.com/v1beta/models",
  OpenAI: "https://api.openai.com/v1/chat/completions",
  Groq: "https://api.groq.com/openai/v1/chat/completions",
  Crebas: "https://api.crebas.com/v1/chat/completions",
  Other: "",
};

const DEFAULT_MODELS: Record<AIProvider, string> = {
  Gemini: "gemini-flash-latest",
  OpenAI: "gpt-5",
  Groq: "llama2-70b-4096",
  Crebas: "crebas-default",
  Other: "",
};

class AIService {
  async getConfig(): Promise<AIConfig> {
    return new Promise((resolve) => {
      chrome.storage.sync.get(
        [
          "ai_provider",
          "ai_apiKey",
          "ai_model",
          "ai_customPrompt",
          "ai_baseUrl",
        ],
        (result) => {
          resolve({
            provider: result.ai_provider || "Gemini",
            apiKey: result.ai_apiKey || "",
            model: result.ai_model || DEFAULT_MODELS.Gemini,
            customPrompt: result.ai_customPrompt || DEFAULT_PROMPT,
            baseUrl: result.ai_baseUrl || "",
          });
        }
      );
    });
  }

  async saveConfig(config: Partial<AIConfig>): Promise<void> {
    return new Promise((resolve) => {
      const data: any = {};
      if (config.provider) data.ai_provider = config.provider;
      if (config.apiKey !== undefined) data.ai_apiKey = config.apiKey;
      if (config.model) data.ai_model = config.model;
      if (config.customPrompt !== undefined)
        data.ai_customPrompt = config.customPrompt;
      if (config.baseUrl !== undefined) data.ai_baseUrl = config.baseUrl;

      chrome.storage.sync.set(data, () => resolve());
    });
  }

  async verifyApiKey(
    provider: AIProvider,
    apiKey: string,
    model: string,
    baseUrl?: string
  ): Promise<boolean> {
    if (!apiKey && provider !== "Other") return false;

    try {
      switch (provider) {
        case "Gemini":
          return await this.verifyGemini(apiKey, model);
        case "OpenAI":
        case "Groq":
        case "Crebas":
        case "Other":
          return await this.verifyOpenAICompatible(
            provider,
            apiKey,
            model,
            baseUrl
          );
        default:
          return false;
      }
    } catch (error) {
      console.error("API Key Verification Error:", error);
      return false;
    }
  }

  private async verifyGemini(apiKey: string, model: string): Promise<boolean> {
    try {
      const response = await axios.post(
        `${PROVIDER_ENDPOINTS.Gemini}/${model}:generateContent?key=${apiKey}`,
        {
          contents: [
            {
              parts: [{ text: "Hello" }],
            },
          ],
        },
        {
          headers: { "Content-Type": "application/json" },
          validateStatus: (status) =>
            status === 200 || status === 400 || status === 401,
        }
      );
      return response.status === 200;
    } catch {
      return false;
    }
  }

  private async verifyOpenAICompatible(
    provider: AIProvider,
    apiKey: string,
    model: string,
    baseUrl?: string
  ): Promise<boolean> {
    try {
      const endpoint = baseUrl || PROVIDER_ENDPOINTS[provider];
      const headers: any = {
        "Content-Type": "application/json",
      };

      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }

      const response = await axios.post(
        endpoint,
        {
          model,
          messages: [{ role: "user", content: "Hello" }],
          max_tokens: 10,
        },
        {
          headers,
          validateStatus: (status) =>
            status === 200 || status === 400 || status === 401,
        }
      );
      return response.status === 200;
    } catch {
      return false;
    }
  }

  async sendMessage(
    problemTitle: string,
    problemDescription: string,
    userMessage: string,
    previousMessages: ChatMessage[] = []
  ): Promise<string> {
    const config = await this.getConfig();

    if (!config.apiKey) {
      throw new Error("API key not configured");
    }

    const systemPrompt = config.customPrompt || DEFAULT_PROMPT;
    const context = `Problem: ${problemTitle}\n\n${problemDescription}`;

    try {
      switch (config.provider) {
        case "Gemini":
          return await this.sendGemini(
            config,
            systemPrompt,
            context,
            userMessage,
            previousMessages
          );
        case "OpenAI":
        case "Groq":
        case "Crebas":
        case "Other":
          return await this.sendOpenAICompatible(
            config,
            systemPrompt,
            context,
            userMessage,
            previousMessages
          );
        default:
          throw new Error("Unsupported AI provider");
      }
    } catch (error: any) {
      console.error("AI Message Error:", error);
      throw new Error(
        error.response?.data?.error?.message || "Failed to get AI response"
      );
    }
  }

  async sendMessageStream(
    problemTitle: string,
    problemDescription: string,
    userMessage: string,
    previousMessages: ChatMessage[] = [],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    const config = await this.getConfig();

    if (!config.apiKey) {
      throw new Error("API key not configured");
    }

    const systemPrompt = config.customPrompt || DEFAULT_PROMPT;
    const context = `Problem: ${problemTitle}\n\n${problemDescription}`;

    try {
      switch (config.provider) {
        case "Gemini":
          return await this.sendGeminiStream(
            config,
            systemPrompt,
            context,
            userMessage,
            previousMessages,
            onChunk
          );
        case "OpenAI":
        case "Groq":
        case "Crebas":
        case "Other":
          return await this.sendOpenAICompatibleStream(
            config,
            systemPrompt,
            context,
            userMessage,
            previousMessages,
            onChunk
          );
        default:
          throw new Error("Unsupported AI provider");
      }
    } catch (error: any) {
      console.error("AI Streaming Error:", error);
      throw new Error(
        error.response?.data?.error?.message || "Failed to stream AI response"
      );
    }
  }

  private async sendGemini(
    config: AIConfig,
    systemPrompt: string,
    context: string,
    userMessage: string,
    previousMessages: ChatMessage[] = []
  ): Promise<string> {
    let conversationText = `${systemPrompt}\n\n${context}\n\n`;

    const recentMessages = previousMessages.slice(-10);
    if (recentMessages.length > 0) {
      conversationText += "Previous conversation:\n";
      recentMessages.forEach((msg) => {
        const role = msg.role === "user" ? "User" : "Assistant";
        conversationText += `${role}: ${msg.content}\n\n`;
      });
    }

    conversationText += `User: ${userMessage}`;

    const response = await axios.post(
      `${PROVIDER_ENDPOINTS.Gemini}/${config.model}:generateContent?key=${config.apiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: conversationText,
              },
            ],
          },
        ],
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    return response.data.candidates[0].content.parts[0].text;
  }

  private async sendGeminiStream(
    config: AIConfig,
    systemPrompt: string,
    context: string,
    userMessage: string,
    previousMessages: ChatMessage[] = [],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    let conversationText = `${systemPrompt}\n\n${context}\n\n`;

    const recentMessages = previousMessages.slice(-10);
    if (recentMessages.length > 0) {
      conversationText += "Previous conversation:\n";
      recentMessages.forEach((msg) => {
        const role = msg.role === "user" ? "User" : "Assistant";
        conversationText += `${role}: ${msg.content}\n\n`;
      });
    }

    conversationText += `User: ${userMessage}`;

    const response = await fetch(
      `${PROVIDER_ENDPOINTS.Gemini}/${config.model}:streamGenerateContent?key=${config.apiKey}&alt=sse`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: conversationText,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error("Response body is not readable");
    }

    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              onChunk(text);
            }
          } catch (e) {
            console.error("Failed to parse SSE data:", e);
          }
        }
      }
    }
  }

  private async sendOpenAICompatible(
    config: AIConfig,
    systemPrompt: string,
    context: string,
    userMessage: string,
    previousMessages: ChatMessage[] = []
  ): Promise<string> {
    const endpoint = config.baseUrl || PROVIDER_ENDPOINTS[config.provider];
    const headers: any = {
      "Content-Type": "application/json",
    };

    if (config.apiKey) {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const messages: any[] = [
      { role: "system", content: systemPrompt },
      { role: "system", content: context },
    ];

    const recentMessages = previousMessages.slice(-10);
    recentMessages.forEach((msg) => {
      messages.push({
        role: msg.role === "system" ? "system" : msg.role,
        content: msg.content,
      });
    });

    messages.push({ role: "user", content: userMessage });

    const response = await axios.post(
      endpoint,
      {
        model: config.model,
        messages,
        temperature: 0.7,
      },
      {
        headers,
      }
    );

    return response.data.choices[0].message.content;
  }

  private async sendOpenAICompatibleStream(
    config: AIConfig,
    systemPrompt: string,
    context: string,
    userMessage: string,
    previousMessages: ChatMessage[] = [],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    const endpoint = config.baseUrl || PROVIDER_ENDPOINTS[config.provider];
    const headers: any = {
      "Content-Type": "application/json",
    };

    if (config.apiKey) {
      headers.Authorization = `Bearer ${config.apiKey}`;
    }

    const messages: any[] = [
      { role: "system", content: systemPrompt },
      { role: "system", content: context },
    ];

    const recentMessages = previousMessages.slice(-10);
    recentMessages.forEach((msg) => {
      messages.push({
        role: msg.role === "system" ? "system" : msg.role,
        content: msg.content,
      });
    });

    messages.push({ role: "user", content: userMessage });

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: 0.7,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error("Response body is not readable");
    }

    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              onChunk(content);
            }
          } catch (e) {
            console.error("Failed to parse SSE data:", e);
          }
        }
      }
    }
  }

  getDefaultPrompt(): string {
    return DEFAULT_PROMPT;
  }

  getDefaultModel(provider: AIProvider): string {
    return DEFAULT_MODELS[provider] || "";
  }

  async getAvailableModels(
    provider: AIProvider,
    apiKey: string,
    baseUrl?: string
  ): Promise<string[]> {
    try {
      switch (provider) {
        case "Gemini":
          return await this.getGeminiModels(apiKey);
        case "OpenAI":
        case "Groq":
        case "Crebas":
        case "Other":
          return await this.getOpenAICompatibleModels(
            provider,
            apiKey,
            baseUrl
          );
        default:
          return [];
      }
    } catch (error) {
      console.error("Failed to fetch models:", error);
      return [];
    }
  }

  private async getGeminiModels(apiKey: string): Promise<string[]> {
    try {
      const response = await axios.get(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.models && Array.isArray(response.data.models)) {
        return response.data.models
          .filter((m: any) =>
            m.supportedGenerationMethods?.includes("generateContent")
          )
          .map((m: any) => m.name.replace("models/", ""));
      }

      throw new Error("Invalid response format");
    } catch (error) {
      console.error("Failed to fetch Gemini models:", error);
      throw error;
    }
  }

  private async getOpenAICompatibleModels(
    provider: AIProvider,
    apiKey: string,
    baseUrl?: string
  ): Promise<string[]> {
    try {
      let modelsEndpoint = "";

      if (baseUrl) {
        modelsEndpoint = baseUrl.replace(/\/chat\/completions\/?$/, "/models");
        if (modelsEndpoint === baseUrl) {
          modelsEndpoint = baseUrl.replace(/\/$/, "") + "/models";
        }
      } else {
        switch (provider) {
          case "OpenAI":
            modelsEndpoint = "https://api.openai.com/v1/models";
            break;
          case "Groq":
            modelsEndpoint = "https://api.groq.com/openai/v1/models";
            break;
          case "Crebas":
            modelsEndpoint = "https://api.crebas.com/v1/models";
            break;
          default:
            throw new Error("Unknown provider");
        }
      }

      const headers: any = {
        "Content-Type": "application/json",
      };

      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }

      const response = await axios.get(modelsEndpoint, { headers });

      if (response.data.data && Array.isArray(response.data.data)) {
        return response.data.data.map((m: any) => m.id);
      }

      if (Array.isArray(response.data)) {
        return response.data.map((m: any) => m.id || m.name || m);
      }

      throw new Error("Invalid response format from models endpoint");
    } catch (error) {
      console.error(`Failed to fetch models from ${provider}:`, error);
      throw error;
    }
  }

  async getChatHistory(problemSlug: string): Promise<ChatMessage[]> {
    return new Promise((resolve) => {
      chrome.storage.local.get([`chat_${problemSlug}`], (result) => {
        resolve(result[`chat_${problemSlug}`] || []);
      });
    });
  }

  async saveChatHistory(
    problemSlug: string,
    messages: ChatMessage[]
  ): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [`chat_${problemSlug}`]: messages }, () =>
        resolve()
      );
    });
  }
}

export const aiService = new AIService();
