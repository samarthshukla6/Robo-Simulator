# Solo-Start

**A local-first AI copilot workspace for chat, vision, embeddings, transcription, and structured output—all running on your server with zero cloud API keys.**

Solo Studio is a Next.js application that leverages open-source AI models to provide a comprehensive AI workspace. It runs models entirely on your server using Transformers.js and WebLLM, eliminating the need for external API keys while maintaining powerful AI capabilities.

![Solo-Start](https://img.shields.io/badge/Next.js-16.0.8-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.2.1-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Auth0](https://img.shields.io/badge/Auth0-4.x-EB5424?style=flat-square&logo=auth0)

---

## 🚀 Features

### Core Functionalities

#### 1. **Chat Interface (Text & Vision)**
- **Text Chat**: Conversational AI with streaming responses
- **Vision Chat**: Image analysis and description using vision-language models
- **Tool-Calling Support**: Models optimized for function calling and structured interactions
- **Real-time Streaming**: Live token-by-token response streaming
- **Quick Prompts**: Pre-configured prompt templates for common tasks
- **Customizable System Prompts**: Domain-specific system prompts with manual override

#### 2. **Structured JSON Generation**
- Generate typed JSON objects from natural language prompts
- Uses Zod schemas for type-safe output
- Perfect for generating plans, specs, and structured data
- Example: Generate launch plans with title, summary, and step-by-step details

#### 3. **Text Embeddings**
- Generate vector embeddings for text using `gte-small` model
- Batch processing support (multiple lines)
- Vector preview (first 8 dimensions displayed)
- Useful for semantic search, similarity matching, and RAG applications

#### 4. **Audio Transcription**
- Speech-to-text using Whisper base model
- Support for audio file uploads
- Real-time microphone recording
- Browser-based audio capture with Web Audio API

#### 5. **User Authentication**
- Auth0 integration for secure user management
- Login and registration flows
- Session management with protected routes
- User profile display with avatar initials

#### 6. **Model Management**
- Multiple model presets with domain-specific configurations
- Server-side model loading with progress tracking
- WebGPU support for browser-based inference (WebLLM)
- Automatic model availability checking

---

## 🛠️ Technologies & Built-in AI Libraries

### Core Framework
- **Next.js 16.0.8** - React framework with App Router
- **React 19.2.1** - UI library
- **TypeScript 5.0** - Type-safe development

### AI & ML Libraries

#### **@built-in-ai/transformers-js** (v0.3.3)
- **Purpose**: Server-side inference for text, vision, embeddings, and transcription
- **Source**: [Built-in AI Transformers.js](https://github.com/built-in-ai/transformers-js)
- **Usage**: Powers all server-side AI operations
- **Models Supported**:
  - Text generation (Llama 3.2 1B, Qwen3 0.6B)
  - Vision-language (SmolVLM 256M)
  - Text embeddings (gte-small)
  - Speech transcription (Whisper base)

#### **@built-in-ai/web-llm** (v0.3.1)
- **Purpose**: Browser-based inference using WebGPU
- **Source**: [Built-in AI WebLLM](https://github.com/built-in-ai/web-llm)
- **Usage**: Client-side model execution for Llama 3.2 3B
- **Benefits**: No server load, runs entirely in browser with WebGPU acceleration
- **Worker-based**: Uses Web Workers for non-blocking inference

#### **Vercel AI SDK** (v5.0.109)
- **Purpose**: Unified AI SDK for streaming, structured output, and embeddings
- **Source**: [Vercel AI SDK](https://sdk.vercel.ai/)
- **Features Used**:
  - `streamText()` - Streaming text generation
  - `generateObject()` - Structured JSON generation
  - `embedMany()` - Batch embeddings
  - `experimental_transcribe()` - Audio transcription

### Authentication
- **@auth0/nextjs-auth0** (v4.x) - Auth0 integration for Next.js (server-side session, middleware-mounted routes)
- **Source**: [Auth0 Next.js SDK](https://github.com/auth0/nextjs-auth0)

### Utilities
- **Zod** (v4.1.13) - Schema validation for structured output
- **@ai-sdk/react** (v2.0.111) - React hooks for AI SDK

---

## 🤖 AI Models

All models are open-source and run locally on your server or in the browser.

### Text Generation Models

| Model | Size | Use Case | Source |
|-------|------|----------|--------|
| **Llama 3.2 1B Instruct** | 1B | General purpose chat, domain-specific prompts | `onnx-community/Llama-3.2-1B-Instruct-q4f16` |
| **Llama 3.2 3B Instruct** | 3B | Browser-based inference (WebGPU) | `Llama-3.2-3B-Instruct-q4f16_1-MLC` |
| **Qwen3 0.6B ONNX** | 0.6B | Tool-calling, structured output, domain-specific | `onnx-community/Qwen3-0.6B-ONNX` |

### Vision Models

| Model | Size | Use Case | Source |
|-------|------|----------|--------|
| **SmolVLM 256M** | 256M | Image analysis, document understanding, product recognition | `HuggingFaceTB/SmolVLM-256M-Instruct` |

**Domain Presets for Vision:**
- General Vision
- Medical Imaging
- Document Analysis
- Product Recognition
- Safety & Security

### Embedding Models

| Model | Dimensions | Use Case | Source |
|-------|------------|----------|--------|
| **gte-small** | 384 | Text embeddings, semantic search | `Supabase/gte-small` |

### Transcription Models

| Model | Size | Use Case | Source |
|-------|------|----------|--------|
| **Whisper Base** | 74M | Speech-to-text, audio transcription | `Xenova/whisper-base` |

---

## 📋 Domain-Specific Presets

The application includes domain-specific system prompts for specialized use cases:

### Text Domains
- **General** - Default conversational AI
- **Marketing & Sales** - Marketing copy, sales strategies
- **Human Resources** - HR policies, employee management
- **Customer Service** - Support responses, FAQ generation

### Vision Domains
- **Medical Imaging** - Medical image analysis
- **Document Analysis** - Document understanding and extraction
- **Product Recognition** - Product identification and description
- **Safety & Security** - Security monitoring, safety analysis

---

## 🏗️ Architecture

### Project Structure

```
Solo-Start/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── profile/         # Profile API (uses Auth0 session)
│   │   │   ├── chat/            # Text & vision chat endpoint
│   │   │   ├── structured/      # Structured JSON generation
│   │   │   ├── embed/           # Text embeddings
│   │   │   ├── transcribe/      # Audio transcription
│   │   │   └── model/           # Model loading progress
│   │   ├── page.tsx             # Main application UI
│   │   └── web-llm-worker.ts    # WebLLM Web Worker
│   ├── components/
│   │   ├── auth-login-trigger.tsx # Link to /auth/login
│   │   └── auth-status.tsx      # Auth status component
│   ├── lib/
│   │   ├── auth0.ts            # Auth0 client (v4)
│   │   └── ai/
│   │       └── models.ts       # Model configurations & presets
│   └── middleware.ts           # Auth0 middleware (mounts /auth/login, /auth/callback, etc.)
└── package.json
```

### API Endpoints

#### `/api/chat` (POST)
- **Purpose**: Text and vision chat with streaming
- **Request Body**:
  ```json
  {
    "messages": Array<{role: "user" | "assistant", content: string | Array}>,
    "modelId": string,
    "systemPrompt": string
  }
  ```
- **Response**: Streaming text chunks

#### `/api/structured` (POST)
- **Purpose**: Generate structured JSON objects
- **Request Body**:
  ```json
  {
    "prompt": string,
    "modelId": string,
    "systemPrompt": string
  }
  ```
- **Response**: JSON object matching Zod schema

#### `/api/embed` (POST)
- **Purpose**: Generate text embeddings
- **Request Body**:
  ```json
  {
    "texts": string[]
  }
  ```
- **Response**: Array of embedding vectors

#### `/api/transcribe` (POST)
- **Purpose**: Transcribe audio to text
- **Request Body**:
  ```json
  {
    "audioBase64": string
  }
  ```
- **Response**: Transcription text

#### `/api/model/progress` (POST)
- **Purpose**: Track model loading progress
- **Request Body**:
  ```json
  {
    "modelId": string
  }
  ```
- **Response**: Streaming progress percentages (1-100)

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+ 
- **npm** or **yarn** or **pnpm**
- **Auth0 Account** (for authentication)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Solo-Start
   ```

2. **Install dependencies**
```bash
npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   # Auth0 (v4) - server-side session
   AUTH0_SECRET='use [openssl rand -hex 32] to generate'
   APP_BASE_URL='http://localhost:3000'
   AUTH0_DOMAIN='your-tenant.auth0.com'
   AUTH0_CLIENT_ID='your-client-id'
   AUTH0_CLIENT_SECRET='your-client-secret'
   AUTH0_AUDIENCE='your-api-audience' # Optional, for profile/finetune APIs
   
   # Auto-Logout Configuration (optional; custom timer if needed)
   NEXT_PUBLIC_AUTO_LOGOUT_TIMEOUT_MS=30000 # 30 seconds for testing (default)
   # For production: NEXT_PUBLIC_AUTO_LOGOUT_TIMEOUT_MS=43200000 # 12 hours (12 * 60 * 60 * 1000ms)
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:3000
   ```

### Building for Production

```bash
npm run build
npm start
```

---

## 🔐 Authentication Setup

1. **Create an Auth0 Application**
   - Go to [Auth0 Dashboard](https://manage.auth0.com/)
   - Create a new "Regular Web Application"
   - Configure callback URLs: `http://localhost:3000/auth/callback`
   - Configure logout URLs: `http://localhost:3000`

2. **Configure Environment Variables**
   - Copy your Auth0 credentials to `.env.local` (use `AUTH0_DOMAIN` and `APP_BASE_URL` for v4)
   - Use `openssl rand -hex 32` to generate `AUTH0_SECRET`

3. **Test Authentication**
   - Click **Log in** or **Sign up** in the app header (navigates to `/auth/login`)
   - Complete the Auth0 flow; you'll be redirected back to the app

---

## 💡 Usage Examples

### Chat Interface
1. Select a model from the sidebar dropdown
2. Choose a quick prompt or type your own message
3. Responses stream in real-time
4. Use the system prompt editor to customize behavior

### Vision Analysis
1. Switch to the "Vision" section
2. Upload an image
3. Ask questions about the image
4. Get detailed analysis based on domain preset

### Structured Output
1. Navigate to "Structured JSON" section
2. Enter a prompt describing the JSON structure you need
3. Click "Generate JSON"
4. Receive a typed object with title, summary, and steps

### Embeddings
1. Go to "Embeddings" section
2. Paste multiple lines of text (one per line)
3. Click "Embed"
4. View the first 8 dimensions of the embedding vector

### Transcription
1. Open "Transcription" section
2. Either:
   - Upload an audio file, or
   - Click "Start mic" to record
3. View the transcribed text

---

## 🎨 UI Features

- **Dark/Light Theme Toggle** - Switch between themes
- **Responsive Design** - Mobile-friendly with collapsible sidebar
- **Model Progress Tracking** - Visual progress bar during model loading
- **Streaming Indicators** - Real-time status updates
- **Quick Prompts** - One-click prompt templates
- **System Prompt Editor** - Customize AI behavior on the fly

---

## 🔧 Configuration

### Model Selection
Models are configured in `src/lib/ai/models.ts`. You can:
- Add new model presets
- Modify domain-specific prompts
- Adjust model parameters

### System Prompts
Domain-specific prompts are auto-generated based on the selected model preset. You can override them manually in the UI.

---

## 📦 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

The app can be deployed to any Node.js hosting platform:
- Railway
- Render
- AWS Amplify
- DigitalOcean App Platform

**Note**: Ensure your hosting platform supports:
- Node.js 20+
- Sufficient memory for model loading (2GB+ recommended)
- WebGPU support (for WebLLM features)

---

## 🐛 Troubleshooting

### Model Loading Issues
- **Problem**: Models fail to load
- **Solution**: Check server memory allocation. Models require 1-2GB RAM minimum.

### WebLLM Not Working
- **Problem**: WebGPU models don't run
- **Solution**: Ensure your browser supports WebGPU (Chrome 113+, Edge 113+)

### Auth0 Errors
- **Problem**: Authentication fails
- **Solution**: Verify callback URLs match exactly in Auth0 dashboard (`/auth/callback`, not `/api/auth/callback`)

### Transcription Fails
- **Problem**: Audio transcription errors
- **Solution**: Ensure audio format is supported (WAV, MP3, WebM)

---

## 📚 Resources

### Documentation
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [Transformers.js](https://huggingface.co/docs/transformers.js)
- [Auth0 Next.js SDK](https://auth0.com/docs/quickstart/webapp/nextjs)

### Model Sources
- [Hugging Face](https://huggingface.co/) - Model repository
- [ONNX Community](https://huggingface.co/onnx-community) - ONNX models
- [MLC-LLM](https://mlc.ai/) - WebLLM models

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- **Built-in AI** - For transformers-js and web-llm libraries
- **Vercel** - For the AI SDK and Next.js framework
- **Hugging Face** - For model hosting and Transformers.js
- **Auth0** - For authentication infrastructure
- **Open Source Community** - For the amazing AI models

---

## 📞 Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Built with ❤️ for the local-first AI community...**
