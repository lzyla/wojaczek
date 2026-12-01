export interface AiService {
  generateReflection(locationName: string): Promise<string | null>;
  generateImage(prompt: string): Promise<string | null>;
  generateMockups(): Promise<string[]>;
}

// Remote generation stays disabled in the public test build.
export const aiService: AiService = {
  async generateReflection() { return null; },
  async generateImage() { return null; },
  async generateMockups() { return []; },
};
