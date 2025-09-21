# MBA AI - Business Idea Analyzer

A comprehensive AI-powered business analysis platform that transforms your business ideas into detailed, actionable insights through multiple specialized AI agents.

## Features

- **Multi-Stage Analysis**: Your business idea goes through 6 specialized AI agents:
  1. **Problem Understanding Agent**: Analyzes and understands your core concept
  2. **Requirements Gathering Agent**: Identifies key requirements and asks clarifying questions
  3. **Solution Refinement Agent**: Refines the solution based on your requirements
  4. **Technical Feasibility Agent**: Assesses technical viability and implementation requirements
  5. **Market Research Agent**: Conducts market analysis and risk assessment (using Perplexity AI)
  6. **Final Report Agent**: Generates comprehensive analysis report

- **Real-time Progress Tracking**: Visual progress indicators show the status of each analysis stage
- **Professional UI**: Clean, modern interface with infographics and smooth transitions
- **Comprehensive Reports**: Detailed business analysis covering all aspects of your idea

## Technology Stack

- **Frontend**: Next.js 15 with TypeScript and Tailwind CSS
- **UI Components**: shadcn/ui component library
- **AI Models**: OpenRouter (free models) and Perplexity AI
- **Styling**: Tailwind CSS with gradient backgrounds and modern design

## Getting Started

### Prerequisites

- Node.js 18+ installed
- API keys from OpenRouter and Perplexity AI

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mba-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` and add your API keys:
   ```env
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   PERPLEXITY_API_KEY=your_perplexity_api_key_here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

### Getting API Keys

#### OpenRouter API Key
1. Visit [OpenRouter.ai](https://openrouter.ai)
2. Sign up for an account
3. Go to API Keys section
4. Generate a new API key
5. Add it to your `.env.local` file

#### Perplexity API Key
1. Visit [Perplexity.ai](https://www.perplexity.ai)
2. Sign up for an account
3. Go to Settings → API
4. Generate an API key
5. Add it to your `.env.local` file

### Running the Application

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Enter Your Business Idea**: In the input field, describe your business idea, concept, or half-baked solution
2. **Start Analysis**: Click the "Start Analysis" button to begin the multi-stage analysis
3. **Monitor Progress**: Watch as your idea progresses through each analysis stage
4. **Review Results**: Explore the comprehensive analysis results in the tabs below

## AI Agents Configuration

### Problem Understanding Agent
- **Model**: Anthropic Claude 3.5 Sonnet
- **Purpose**: Analyzes and understands the core business concept
- **Focus**: Problem identification, target audience, value proposition

### Requirements Gathering Agent
- **Model**: OpenAI GPT-4o Mini
- **Purpose**: Generates key questions to clarify requirements
- **Focus**: Market, technical, timeline, and resource requirements

### Solution Refinement Agent
- **Model**: Anthropic Claude 3.5 Sonnet
- **Purpose**: Refines the solution based on requirements
- **Focus**: Enhanced solution design, implementation approach

### Technical Feasibility Agent
- **Model**: Google Gemini Pro
- **Purpose**: Assesses technical viability
- **Focus**: Technology stack, architecture, implementation complexity

### Market Research Agent
- **Model**: Perplexity AI (Llama 3.1 Sonar)
- **Purpose**: Conducts market analysis and research
- **Focus**: Market size, competition, trends, risk assessment

### Final Report Agent
- **Model**: Anthropic Claude 3.5 Sonnet
- **Purpose**: Generates comprehensive final report
- **Focus**: Synthesizes all analysis into actionable business insights

## API Endpoints

The application uses the following API endpoints:

- `POST /api/agents/problem-understanding` - Analyzes business idea
- `POST /api/agents/requirements-gathering` - Generates requirements questions
- `POST /api/agents/solution-refinement` - Refines the solution
- `POST /api/agents/technical-feasibility` - Assesses technical feasibility
- `POST /api/agents/market-research` - Conducts market research
- `POST /api/agents/final-report` - Generates final report

## Troubleshooting

### Common Issues

1. **API Key Errors**
   - Ensure your API keys are correctly added to `.env.local`
   - Verify that your API keys are active and have sufficient credits

2. **Analysis Failures**
   - Check your internet connection
   - Verify API service status
   - Review console logs for specific error messages

3. **Build Errors**
   - Ensure all dependencies are installed: `npm install`
   - Check for TypeScript errors: `npm run lint`

### Support

If you encounter any issues:
1. Check the console for error messages
2. Verify your API keys are correct
3. Ensure all dependencies are properly installed
4. Review the troubleshooting section above

## Contributing

This project is designed to be a comprehensive business analysis tool. Feel free to suggest improvements or report issues.

## License

This project is for educational and demonstration purposes. Please ensure you comply with the terms of service of the AI providers used.

## Disclaimer

The analysis provided by this tool is for informational purposes only. Always consult with professional business advisors before making business decisions.