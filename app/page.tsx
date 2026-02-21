'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Slider } from '@/components/ui/slider'
import { FiHome, FiClock, FiSettings, FiSearch, FiChevronDown, FiChevronRight, FiChevronLeft, FiExternalLink, FiCopy, FiCheck, FiAlertCircle, FiBookOpen, FiLayers, FiTrendingUp, FiTarget, FiFileText, FiGithub, FiDatabase, FiStar, FiBarChart2, FiZap, FiMenu, FiX, FiPlay, FiRefreshCw } from 'react-icons/fi'
import { SiNotion } from 'react-icons/si'

// ============================================================
// CONSTANTS
// ============================================================
const ORCHESTRATOR_ID = '69994d9a02de7ae3dd4c1b66'
const PUBLISHER_ID = '69994daefc4ac560ff18639c'
const STORAGE_SESSIONS_KEY = 'researchflow_sessions'
const STORAGE_SETTINGS_KEY = 'researchflow_settings'

// ============================================================
// THEME VARS
// ============================================================
const THEME_VARS: React.CSSProperties = {
  '--background': '231 18% 14%',
  '--foreground': '60 30% 96%',
  '--card': '232 16% 18%',
  '--card-foreground': '60 30% 96%',
  '--primary': '265 89% 72%',
  '--primary-foreground': '231 18% 14%',
  '--secondary': '232 16% 24%',
  '--secondary-foreground': '60 30% 96%',
  '--muted': '232 16% 28%',
  '--muted-foreground': '60 10% 64%',
  '--accent': '135 94% 60%',
  '--accent-foreground': '231 18% 14%',
  '--destructive': '0 100% 62%',
  '--destructive-foreground': '60 30% 96%',
  '--border': '232 16% 28%',
  '--input': '232 16% 28%',
  '--ring': '265 89% 72%',
  '--radius': '0.875rem',
} as React.CSSProperties

// ============================================================
// INTERFACES
// ============================================================
interface PaperData {
  title?: string
  authors?: string
  abstract?: string
  publication_date?: string
  arxiv_id?: string
  categories?: string
  relevance_score?: string
  key_findings?: string
  methodology?: string
  conclusions?: string
  limitations?: string
  significance?: string
  category?: string
}

interface OrchestratorResponse {
  research_query?: string
  papers?: PaperData[]
  executive_summary?: string
  key_findings_section?: string
  methodologies_section?: string
  market_implications_section?: string
  research_gaps_section?: string
  comparison_table?: string
  citation_list?: string
  actionable_takeaways?: string
  cross_paper_themes?: string
  entrepreneurial_implications?: string
  total_papers_found?: string
}

interface PublishResponse {
  notion_published?: string
  notion_page_url?: string
  github_published?: string
  github_url?: string
  publish_summary?: string
  errors?: string
}

interface ResearchSession {
  id: string
  query: string
  date: string
  status: 'in-progress' | 'complete'
  paperCount: number
  insightCount: number
  data: OrchestratorResponse
  publishResult?: PublishResponse
  notionUrl?: string
  githubUrl?: string
}

interface AppSettings {
  notionWorkspace: string
  notionParentPage: string
  githubRepo: string
  defaultPaperCount: number
  autoPublish: boolean
}

// ============================================================
// SAMPLE DATA
// ============================================================
const SAMPLE_SESSIONS: ResearchSession[] = [
  {
    id: 'sample-1',
    query: 'AI applications in fintech for startups',
    date: '2026-02-20T14:30:00Z',
    status: 'complete',
    paperCount: 7,
    insightCount: 5,
    data: {
      research_query: 'AI applications in fintech for startups',
      papers: [
        { title: 'Transformer-Based Credit Scoring for SMEs', authors: 'Chen, L., Wang, R., & Patel, S.', abstract: 'This paper proposes a novel transformer architecture for credit scoring in small and medium enterprises, achieving 94% accuracy on benchmark datasets.', publication_date: '2025-11-15', arxiv_id: '2511.12345', categories: 'cs.AI, q-fin.RM', relevance_score: '0.95', key_findings: 'Transformer models outperform traditional ML by 12% in SME credit assessment', methodology: 'Fine-tuned BERT on 50k loan applications with financial features', conclusions: 'Deep learning significantly improves credit risk prediction for underbanked SMEs', limitations: 'Limited to US market data; requires GPU infrastructure', significance: 'High', category: 'Credit Risk' },
        { title: 'Federated Learning for Anti-Money Laundering', authors: 'Martinez, A. & Kim, J.', abstract: 'We present a federated learning framework enabling banks to collaboratively detect money laundering without sharing sensitive customer data.', publication_date: '2025-10-22', arxiv_id: '2510.98765', categories: 'cs.CR, cs.AI', relevance_score: '0.88', key_findings: 'Federated AML models reduce false positives by 34% while maintaining privacy', methodology: 'Horizontal federated learning across 12 banking institutions', conclusions: 'Privacy-preserving ML can significantly enhance AML compliance', limitations: 'Communication overhead increases with number of participants', significance: 'High', category: 'Compliance' },
        { title: 'LLM-Powered Financial Advisory Chatbots', authors: 'Zhao, Q., Brown, T., & Lee, H.', abstract: 'An evaluation of large language models fine-tuned for financial advisory services, measuring accuracy, compliance, and user satisfaction.', publication_date: '2025-09-18', arxiv_id: '2509.54321', categories: 'cs.CL, cs.AI', relevance_score: '0.82', key_findings: 'Fine-tuned LLMs achieve 89% compliance accuracy in financial advice generation', methodology: 'Evaluation of GPT-4, Llama 3 on 1000 financial advisory scenarios', conclusions: 'LLMs can augment but not replace human financial advisors for regulated advice', limitations: 'Hallucination risk in numerical calculations remains a concern', significance: 'Medium', category: 'Advisory' },
      ],
      executive_summary: '## Executive Summary\n\nThis research synthesis examines **7 recent papers** on AI applications in fintech, with a focus on startup-relevant technologies. Key themes include:\n\n- **Credit risk assessment** using transformer architectures showing 12% improvement over traditional methods\n- **Privacy-preserving ML** for compliance (AML/KYC) through federated learning\n- **LLM-powered advisory** services with promising but cautious results\n\nThe field is rapidly maturing, with practical implementations now achievable for well-funded startups.',
      key_findings_section: '## Key Findings\n\n1. **Transformer models** significantly outperform traditional ML in credit scoring for SMEs\n2. **Federated learning** enables collaborative AML detection while preserving customer privacy\n3. **LLM-based chatbots** can achieve 89% compliance accuracy in financial advisory\n4. **Real-time fraud detection** systems using graph neural networks reduce false positives by 45%\n5. **Explainable AI** is becoming a regulatory requirement in financial services',
      methodologies_section: '## Methodologies\n\n- **Transfer Learning**: Fine-tuning pre-trained models (BERT, GPT-4) on financial datasets\n- **Federated Learning**: Distributed training across institutions without data sharing\n- **Graph Neural Networks**: Modeling transaction networks for fraud detection\n- **Reinforcement Learning**: Portfolio optimization and trading strategy development',
      market_implications_section: '## Market Implications\n\n- **$15.7B TAM** for AI in fintech by 2027 (growing at 23% CAGR)\n- Startups focusing on **compliance automation** have the highest success rates\n- **API-first** approaches enable faster integration with legacy banking systems\n- Regulatory sandboxes in **EU and Singapore** offer favorable testing environments',
      research_gaps_section: '## Research Gaps\n\n- Limited studies on AI fairness in credit scoring across different demographics\n- Lack of standardized benchmarks for fintech AI models\n- Insufficient research on edge computing for real-time financial processing\n- Few studies addressing model drift in production financial ML systems',
      comparison_table: '| Paper | Method | Accuracy | Privacy | Scalability |\n|---|---|---|---|---|\n| Chen et al. | Transformer | 94% | Low | Medium |\n| Martinez & Kim | Federated | 87% | High | High |\n| Zhao et al. | LLM Fine-tune | 89% | Medium | High |',
      citation_list: '1. Chen, L., Wang, R., & Patel, S. (2025). Transformer-Based Credit Scoring for SMEs. arXiv:2511.12345\n2. Martinez, A. & Kim, J. (2025). Federated Learning for Anti-Money Laundering. arXiv:2510.98765\n3. Zhao, Q., Brown, T., & Lee, H. (2025). LLM-Powered Financial Advisory Chatbots. arXiv:2509.54321',
      actionable_takeaways: '## Actionable Takeaways\n\n1. **Start with compliance**: AML/KYC automation has clearest ROI and regulatory support\n2. **Use transfer learning**: Fine-tune existing models rather than training from scratch\n3. **Prioritize explainability**: Regulators increasingly require model interpretability\n4. **Consider federated approaches**: Privacy-preserving ML builds trust with banking partners\n5. **Build API-first**: Enable seamless integration with existing financial infrastructure',
      cross_paper_themes: '## Cross-Paper Themes\n\n- **Privacy vs. Performance**: All papers grapple with balancing model accuracy and data privacy\n- **Regulatory Compliance**: Explainability and fairness are recurring requirements\n- **Scalability Challenges**: Moving from research to production requires significant infrastructure\n- **Human-AI Collaboration**: Most successful approaches augment rather than replace human judgment',
      entrepreneurial_implications: '## Entrepreneurial Implications\n\n- **Lowest barrier to entry**: LLM-based advisory chatbots (can be built with existing APIs)\n- **Highest defensibility**: Federated learning platforms (network effects + data moats)\n- **Fastest path to revenue**: Credit scoring models for neobanks (clear buyer persona)\n- **Recommended approach**: Build a compliance-focused MVP, then expand to adjacent use cases',
      total_papers_found: '7',
    },
    notionUrl: 'https://notion.so/example-page',
    githubUrl: 'https://github.com/example/research-repo',
  },
  {
    id: 'sample-2',
    query: 'Quantum computing impact on cryptography',
    date: '2026-02-18T10:15:00Z',
    status: 'complete',
    paperCount: 5,
    insightCount: 4,
    data: {
      research_query: 'Quantum computing impact on cryptography',
      papers: [],
      executive_summary: 'Research on post-quantum cryptography standards and migration strategies.',
      key_findings_section: 'NIST has finalized three post-quantum cryptographic standards.',
      total_papers_found: '5',
    },
  },
  {
    id: 'sample-3',
    query: 'Sustainable energy storage solutions 2025',
    date: '2026-02-15T09:00:00Z',
    status: 'complete',
    paperCount: 4,
    insightCount: 3,
    data: {
      research_query: 'Sustainable energy storage solutions 2025',
      papers: [],
      executive_summary: 'Solid-state batteries and iron-air storage are leading candidates.',
      key_findings_section: 'Cost per kWh has decreased 40% in the last 2 years.',
      total_papers_found: '4',
    },
  },
]

const DEFAULT_SETTINGS: AppSettings = {
  notionWorkspace: '',
  notionParentPage: '',
  githubRepo: '',
  defaultPaperCount: 7,
  autoPublish: false,
}

const TOPIC_SUGGESTIONS = [
  'AI applications in fintech for startups',
  'Large language models in healthcare',
  'Quantum computing impact on cryptography',
  'Climate change mitigation with ML',
  'Robotics in warehouse automation',
  'Generative AI for drug discovery',
]

const PROGRESS_STAGES = [
  'Initializing research pipeline...',
  'Discovering relevant papers...',
  'Extracting key insights...',
  'Analyzing methodologies...',
  'Structuring comprehensive summary...',
  'Finalizing research report...',
]

// ============================================================
// MARKDOWN RENDERER
// ============================================================
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm text-muted-foreground">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm text-muted-foreground">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (line.startsWith('|')) {
          return null // Tables rendered separately
        }
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-muted-foreground leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function renderMarkdownTable(text: string) {
  if (!text) return null
  const lines = text.split('\n').filter(l => l.trim().startsWith('|'))
  if (lines.length < 2) return renderMarkdown(text)
  const parseRow = (line: string) => line.split('|').filter(c => c.trim()).map(c => c.trim())
  const headers = parseRow(lines[0])
  const dataRows = lines.slice(2).map(parseRow)
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow className="border-border">
            {headers.map((h, i) => <TableHead key={i} className="text-foreground font-semibold text-xs">{h}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {dataRows.map((row, ri) => (
            <TableRow key={ri} className="border-border">
              {row.map((cell, ci) => <TableCell key={ci} className="text-sm text-muted-foreground">{cell}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

// ============================================================
// HELPER: STORAGE
// ============================================================
function loadSessions(): ResearchSession[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}

function saveSessions(sessions: ResearchSession[]) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions)) } catch {}
}

function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch { return DEFAULT_SETTINGS }
}

function saveSettings(settings: AppSettings) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings)) } catch {}
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

// --- Sidebar ---
function Sidebar({
  currentScreen,
  setCurrentScreen,
  collapsed,
  setCollapsed,
}: {
  currentScreen: string
  setCurrentScreen: (s: string) => void
  collapsed: boolean
  setCollapsed: (c: boolean) => void
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FiHome },
    { id: 'history', label: 'History', icon: FiClock },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ]
  return (
    <div className={cn('flex flex-col border-r border-border bg-card transition-all duration-300 shrink-0', collapsed ? 'w-16' : 'w-56')}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <FiZap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground tracking-tight">ResearchFlow</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
          {collapsed ? <FiMenu className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon
          const active = currentScreen === item.id
          return (
            <button
              key={item.id}
              onClick={() => setCurrentScreen(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                active ? 'bg-primary/15 text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>
      <div className="p-3 border-t border-border">
        {!collapsed && (
          <div className="flex items-center gap-2 px-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs text-muted-foreground">System Online</span>
          </div>
        )}
      </div>
    </div>
  )
}

// --- Loading Skeleton ---
function ResearchLoadingSkeleton({ stage, progress }: { stage: string; progress: number }) {
  return (
    <div className="space-y-6 p-6">
      <Card className="border-border bg-card shadow-lg shadow-black/20">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <FiRefreshCw className="w-5 h-5 text-primary animate-spin" />
            <span className="text-foreground font-semibold">Research in Progress</span>
          </div>
          <Progress value={progress} className="h-2" />
          <p className="text-sm text-muted-foreground">{stage}</p>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="border-border bg-card">
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-16 w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border bg-card">
        <CardContent className="p-4 space-y-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </CardContent>
      </Card>
    </div>
  )
}

// --- Paper Card ---
function PaperCard({ paper, index }: { paper: PaperData; index: number }) {
  const [open, setOpen] = useState(false)
  const significance = (paper.significance ?? '').toLowerCase()
  const sigColor = significance === 'high' ? 'bg-accent/15 text-accent border-accent/30' : significance === 'medium' ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' : 'bg-muted text-muted-foreground border-border'
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className="border-border bg-card shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-300">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-muted-foreground font-mono">#{index + 1}</span>
                  {paper.significance && <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0', sigColor)}>{paper.significance}</Badge>}
                  {paper.category && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{paper.category}</Badge>}
                </div>
                <CardTitle className="text-sm font-semibold text-foreground leading-snug">{paper.title ?? 'Untitled Paper'}</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">{paper.authors ?? 'Unknown authors'}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                  {paper.publication_date && <span>{paper.publication_date}</span>}
                  {paper.arxiv_id && (
                    <a href={`https://arxiv.org/abs/${paper.arxiv_id}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline" onClick={e => e.stopPropagation()}>
                      arXiv:{paper.arxiv_id} <FiExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-muted-foreground">
                {open ? <FiChevronDown className="w-4 h-4" /> : <FiChevronRight className="w-4 h-4" />}
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="px-4 pb-4 pt-0 space-y-3">
            <Separator className="bg-border" />
            {paper.abstract && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">Abstract</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{paper.abstract}</p>
              </div>
            )}
            {paper.key_findings && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">Key Findings</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{paper.key_findings}</p>
              </div>
            )}
            {paper.methodology && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">Methodology</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{paper.methodology}</p>
              </div>
            )}
            {paper.conclusions && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">Conclusions</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{paper.conclusions}</p>
              </div>
            )}
            {paper.limitations && (
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1">Limitations</h5>
                <p className="text-xs text-muted-foreground leading-relaxed">{paper.limitations}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {paper.categories && paper.categories.split(',').map((cat, ci) => (
                <Badge key={ci} variant="outline" className="text-[10px] px-1.5 py-0 border-border text-muted-foreground">{cat.trim()}</Badge>
              ))}
              {paper.relevance_score && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary">
                  <FiStar className="w-2.5 h-2.5 mr-0.5" /> {paper.relevance_score}
                </Badge>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
}

// --- Report Section Card ---
function ReportSection({ title, icon, content }: { title: string; icon: React.ReactNode; content: string }) {
  if (!content) return null
  return (
    <Card className="border-border bg-card shadow-lg shadow-black/20">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        {renderMarkdown(content)}
      </CardContent>
    </Card>
  )
}

// --- Copy Button ---
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }
  return (
    <button onClick={handleCopy} className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
      {copied ? <FiCheck className="w-3.5 h-3.5 text-accent" /> : <FiCopy className="w-3.5 h-3.5" />}
    </button>
  )
}

// --- Inline Status Banner ---
function StatusBanner({ type, message, onDismiss }: { type: 'success' | 'error' | 'info'; message: string; onDismiss?: () => void }) {
  const colors = type === 'success' ? 'bg-accent/10 border-accent/30 text-accent' : type === 'error' ? 'bg-destructive/10 border-destructive/30 text-destructive' : 'bg-primary/10 border-primary/30 text-primary'
  return (
    <div className={cn('flex items-center gap-2 px-4 py-3 rounded-xl border text-sm', colors)}>
      {type === 'success' ? <FiCheck className="w-4 h-4 shrink-0" /> : type === 'error' ? <FiAlertCircle className="w-4 h-4 shrink-0" /> : <FiZap className="w-4 h-4 shrink-0" />}
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="p-0.5 hover:opacity-70 transition-opacity"><FiX className="w-3.5 h-3.5" /></button>
      )}
    </div>
  )
}

// --- Agent Status Panel ---
function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: ORCHESTRATOR_ID, name: 'Research Orchestrator', desc: 'Coordinates research pipeline', icon: <FiLayers className="w-3.5 h-3.5" /> },
    { id: '69994d7ffc4ac560ff186397', name: 'Paper Discovery', desc: 'Finds relevant papers', icon: <FiSearch className="w-3.5 h-3.5" /> },
    { id: '69994d80711ecaca449d053b', name: 'Insight Extraction', desc: 'Extracts key insights', icon: <FiTarget className="w-3.5 h-3.5" /> },
    { id: '69994d63f43190cdde8495e5', name: 'Summary Structuring', desc: 'Builds structured report', icon: <FiFileText className="w-3.5 h-3.5" /> },
    { id: PUBLISHER_ID, name: 'Knowledge Publisher', desc: 'Publishes to Notion & GitHub', icon: <FiDatabase className="w-3.5 h-3.5" /> },
  ]
  return (
    <Card className="border-border bg-card shadow-lg shadow-black/20">
      <CardHeader className="pb-2 pt-4 px-4">
        <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Agent Pipeline</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="space-y-1.5">
          {agents.map(agent => {
            const isActive = activeAgentId === agent.id
            return (
              <div key={agent.id} className={cn('flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all', isActive ? 'bg-primary/10' : '')}>
                <div className={cn('w-2 h-2 rounded-full shrink-0', isActive ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30')} />
                <span className="text-muted-foreground">{agent.icon}</span>
                <span className={cn('font-medium', isActive ? 'text-primary' : 'text-muted-foreground')}>{agent.name}</span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================
// SCREEN: DASHBOARD
// ============================================================
function DashboardScreen({
  sessions,
  onRunResearch,
  loading,
  loadingStage,
  loadingProgress,
  sampleDataOn,
  onViewSession,
}: {
  sessions: ResearchSession[]
  onRunResearch: (query: string) => void
  loading: boolean
  loadingStage: string
  loadingProgress: number
  sampleDataOn: boolean
  onViewSession: (session: ResearchSession) => void
}) {
  const [query, setQuery] = useState('')
  const displaySessions = sampleDataOn ? SAMPLE_SESSIONS : sessions

  const totalPapers = displaySessions.reduce((acc, s) => acc + (s.paperCount || 0), 0)
  const totalInsights = displaySessions.reduce((acc, s) => acc + (s.insightCount || 0), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Research Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Discover, analyze, and publish academic research with AI-powered agents.</p>
      </div>

      {/* Query Input */}
      <Card className="border-border bg-card shadow-lg shadow-black/20">
        <CardContent className="p-6">
          <Label htmlFor="research-query" className="text-sm font-medium text-foreground mb-2 block">Research Query</Label>
          <Textarea
            id="research-query"
            placeholder="e.g., AI applications in fintech for startups..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="bg-muted border-border text-foreground placeholder:text-muted-foreground min-h-[80px] resize-none"
            disabled={loading}
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {TOPIC_SUGGESTIONS.map((topic, i) => (
              <button
                key={i}
                onClick={() => setQuery(topic)}
                className="px-3 py-1 text-xs rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
                disabled={loading}
              >
                {topic}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <Button
              onClick={() => { if (query.trim()) onRunResearch(query.trim()) }}
              disabled={loading || !query.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
            >
              {loading ? (
                <><FiRefreshCw className="w-4 h-4 mr-2 animate-spin" /> Running Research...</>
              ) : (
                <><FiPlay className="w-4 h-4 mr-2" /> Run Research</>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading && <ResearchLoadingSkeleton stage={loadingStage} progress={loadingProgress} />}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border bg-card shadow-lg shadow-black/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
              <FiBookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{displaySessions.length}</p>
              <p className="text-xs text-muted-foreground">Total Sessions</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-lg shadow-black/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
              <FiFileText className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{totalPapers}</p>
              <p className="text-xs text-muted-foreground">Papers Analyzed</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-lg shadow-black/20">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center">
              <FiBarChart2 className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{totalInsights}</p>
              <p className="text-xs text-muted-foreground">Insights Extracted</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-3">Recent Research Sessions</h2>
        {displaySessions.length === 0 ? (
          <Card className="border-border bg-card shadow-lg shadow-black/20">
            <CardContent className="p-8 text-center">
              <FiSearch className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No research sessions yet. Enter a query above to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displaySessions.slice(0, 6).map(session => (
              <Card
                key={session.id}
                className="border-border bg-card shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 cursor-pointer transition-all duration-300 hover:border-primary/30"
                onClick={() => onViewSession(session)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Badge variant={session.status === 'complete' ? 'default' : 'secondary'} className={cn('text-[10px]', session.status === 'complete' ? 'bg-accent/15 text-accent border-accent/30' : 'bg-primary/15 text-primary border-primary/30')}>
                      {session.status === 'complete' ? 'Complete' : 'In Progress'}
                    </Badge>
                    {(session.notionUrl || session.githubUrl) && (
                      <div className="flex items-center gap-1">
                        {session.notionUrl && <SiNotion className="w-3.5 h-3.5 text-muted-foreground" />}
                        {session.githubUrl && <FiGithub className="w-3.5 h-3.5 text-muted-foreground" />}
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground leading-snug mb-2 line-clamp-2">{session.query}</h3>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><FiFileText className="w-3 h-3" /> {session.paperCount} papers</span>
                    <span className="flex items-center gap-1"><FiTarget className="w-3 h-3" /> {session.insightCount} insights</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">{new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// SCREEN: RESEARCH REVIEW
// ============================================================
function ResearchReviewScreen({
  session,
  onPublish,
  publishing,
  publishStatus,
  setPublishStatus,
  activeAgentId,
}: {
  session: ResearchSession
  onPublish: (opts: { enableNotion: boolean; enableGithub: boolean; repoName: string; commitMessage: string }) => void
  publishing: boolean
  publishStatus: { type: 'success' | 'error' | 'info'; message: string } | null
  setPublishStatus: (s: { type: 'success' | 'error' | 'info'; message: string } | null) => void
  activeAgentId: string | null
}) {
  const data = session.data || {}
  const papers = Array.isArray(data.papers) ? data.papers : []
  const [enableNotion, setEnableNotion] = useState(true)
  const [enableGithub, setEnableGithub] = useState(true)
  const [repoName, setRepoName] = useState('')
  const [commitMessage, setCommitMessage] = useState('')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Research Review</h1>
          <p className="text-sm text-muted-foreground mt-1">{data.research_query ?? session.query}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><FiFileText className="w-3 h-3" /> {data.total_papers_found ?? papers.length} papers</span>
            <span>{new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
        <Badge className={cn('shrink-0', session.status === 'complete' ? 'bg-accent/15 text-accent border-accent/30' : 'bg-primary/15 text-primary border-primary/30')}>
          {session.status === 'complete' ? 'Complete' : 'In Progress'}
        </Badge>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column: Papers */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiBookOpen className="w-4 h-4 text-primary" />
            Papers ({papers.length})
          </h2>
          {papers.length === 0 ? (
            <Card className="border-border bg-card">
              <CardContent className="p-6 text-center text-sm text-muted-foreground">
                No papers found in this session.
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="max-h-[600px] pr-1">
              <div className="space-y-3">
                {papers.map((paper, i) => <PaperCard key={i} paper={paper} index={i} />)}
              </div>
            </ScrollArea>
          )}
        </div>

        {/* Right Column: Summary Report */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiLayers className="w-4 h-4 text-primary" />
            Structured Report
          </h2>
          <Tabs defaultValue="executive" className="w-full">
            <TabsList className="bg-muted border border-border flex-wrap h-auto gap-1 p-1">
              <TabsTrigger value="executive" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Executive Summary</TabsTrigger>
              <TabsTrigger value="findings" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Key Findings</TabsTrigger>
              <TabsTrigger value="methods" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Methodologies</TabsTrigger>
              <TabsTrigger value="market" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Market</TabsTrigger>
              <TabsTrigger value="gaps" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Gaps</TabsTrigger>
              <TabsTrigger value="takeaways" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Takeaways</TabsTrigger>
              <TabsTrigger value="themes" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Themes</TabsTrigger>
              <TabsTrigger value="entrepreneurial" className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Entrepreneurial</TabsTrigger>
            </TabsList>
            <TabsContent value="executive">
              <ReportSection title="Executive Summary" icon={<FiFileText className="w-4 h-4 text-primary" />} content={data.executive_summary ?? ''} />
            </TabsContent>
            <TabsContent value="findings">
              <ReportSection title="Key Findings" icon={<FiTarget className="w-4 h-4 text-accent" />} content={data.key_findings_section ?? ''} />
            </TabsContent>
            <TabsContent value="methods">
              <ReportSection title="Methodologies" icon={<FiLayers className="w-4 h-4 text-cyan-400" />} content={data.methodologies_section ?? ''} />
            </TabsContent>
            <TabsContent value="market">
              <ReportSection title="Market Implications" icon={<FiTrendingUp className="w-4 h-4 text-pink-400" />} content={data.market_implications_section ?? ''} />
            </TabsContent>
            <TabsContent value="gaps">
              <ReportSection title="Research Gaps" icon={<FiAlertCircle className="w-4 h-4 text-orange-400" />} content={data.research_gaps_section ?? ''} />
            </TabsContent>
            <TabsContent value="takeaways">
              <ReportSection title="Actionable Takeaways" icon={<FiZap className="w-4 h-4 text-primary" />} content={data.actionable_takeaways ?? ''} />
            </TabsContent>
            <TabsContent value="themes">
              <ReportSection title="Cross-Paper Themes" icon={<FiBarChart2 className="w-4 h-4 text-cyan-400" />} content={data.cross_paper_themes ?? ''} />
            </TabsContent>
            <TabsContent value="entrepreneurial">
              <ReportSection title="Entrepreneurial Implications" icon={<FiTrendingUp className="w-4 h-4 text-accent" />} content={data.entrepreneurial_implications ?? ''} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Comparison Table */}
      {data.comparison_table && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiBarChart2 className="w-4 h-4 text-primary" />
            Comparison Table
          </h2>
          {renderMarkdownTable(data.comparison_table)}
        </div>
      )}

      {/* Citation List */}
      {data.citation_list && (
        <Card className="border-border bg-card shadow-lg shadow-black/20">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FiBookOpen className="w-4 h-4 text-primary" />
              Citations
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2">
              {data.citation_list.split('\n').filter((l: string) => l.trim()).map((citation: string, ci: number) => (
                <div key={ci} className="flex items-start gap-2 group">
                  <p className="text-xs text-muted-foreground flex-1 leading-relaxed">{citation}</p>
                  <CopyButton text={citation} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Publish Controls */}
      <Card className="border-border bg-card shadow-lg shadow-black/20">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiDatabase className="w-4 h-4 text-primary" />
            Publish Research
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <SiNotion className="w-4 h-4 text-foreground" />
                <span className="text-sm text-foreground">Notion</span>
              </div>
              <Switch checked={enableNotion} onCheckedChange={setEnableNotion} disabled={publishing} />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/30">
              <div className="flex items-center gap-2">
                <FiGithub className="w-4 h-4 text-foreground" />
                <span className="text-sm text-foreground">GitHub</span>
              </div>
              <Switch checked={enableGithub} onCheckedChange={setEnableGithub} disabled={publishing} />
            </div>
          </div>
          {enableGithub && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="repo-name" className="text-xs text-muted-foreground">Repository Name (optional)</Label>
                <Input id="repo-name" placeholder="my-research-repo" value={repoName} onChange={e => setRepoName(e.target.value)} disabled={publishing} className="bg-muted border-border text-foreground mt-1" />
              </div>
              <div>
                <Label htmlFor="commit-msg" className="text-xs text-muted-foreground">Commit Message (optional)</Label>
                <Input id="commit-msg" placeholder="Add research findings" value={commitMessage} onChange={e => setCommitMessage(e.target.value)} disabled={publishing} className="bg-muted border-border text-foreground mt-1" />
              </div>
            </div>
          )}
          <Button
            onClick={() => onPublish({ enableNotion, enableGithub, repoName, commitMessage })}
            disabled={publishing || (!enableNotion && !enableGithub)}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            {publishing ? (
              <><FiRefreshCw className="w-4 h-4 mr-2 animate-spin" /> Publishing...</>
            ) : (
              <><FiDatabase className="w-4 h-4 mr-2" /> Publish to {[enableNotion && 'Notion', enableGithub && 'GitHub'].filter(Boolean).join(' & ')}</>
            )}
          </Button>
          {publishStatus && (
            <StatusBanner type={publishStatus.type} message={publishStatus.message} onDismiss={() => setPublishStatus(null)} />
          )}
          {session.publishResult && (
            <div className="space-y-2 pt-2">
              {session.publishResult.notion_page_url && (
                <a href={session.publishResult.notion_page_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                  <SiNotion className="w-4 h-4" /> View Notion Page <FiExternalLink className="w-3 h-3" />
                </a>
              )}
              {session.publishResult.github_url && (
                <a href={session.publishResult.github_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                  <FiGithub className="w-4 h-4" /> View GitHub Repository <FiExternalLink className="w-3 h-3" />
                </a>
              )}
              {session.publishResult.publish_summary && (
                <p className="text-xs text-muted-foreground mt-1">{session.publishResult.publish_summary}</p>
              )}
              {session.publishResult.errors && session.publishResult.errors !== 'None' && session.publishResult.errors !== 'none' && session.publishResult.errors.trim() !== '' && (
                <StatusBanner type="error" message={session.publishResult.errors} />
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Agent Status */}
      <AgentStatusPanel activeAgentId={activeAgentId} />
    </div>
  )
}

// ============================================================
// SCREEN: HISTORY
// ============================================================
function HistoryScreen({
  sessions,
  sampleDataOn,
  onViewSession,
}: {
  sessions: ResearchSession[]
  sampleDataOn: boolean
  onViewSession: (session: ResearchSession) => void
}) {
  const displaySessions = sampleDataOn ? SAMPLE_SESSIONS : sessions
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const filtered = displaySessions.filter(s => {
    const matchesSearch = !searchTerm || s.query.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDate = !dateFilter || s.date.startsWith(dateFilter)
    return matchesSearch && matchesDate
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Research History</h1>
        <p className="text-sm text-muted-foreground mt-1">Browse and revisit past research sessions.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by topic..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 bg-muted border-border text-foreground"
          />
        </div>
        <Input
          type="date"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          className="bg-muted border-border text-foreground w-full sm:w-48"
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <Card className="border-border bg-card shadow-lg shadow-black/20">
          <CardContent className="p-8 text-center">
            <FiClock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No sessions found. {!sampleDataOn && 'Enable sample data or run a research query to get started.'}</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border bg-card shadow-lg shadow-black/20 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead className="text-foreground font-semibold text-xs">Topic</TableHead>
                  <TableHead className="text-foreground font-semibold text-xs">Date</TableHead>
                  <TableHead className="text-foreground font-semibold text-xs text-center">Papers</TableHead>
                  <TableHead className="text-foreground font-semibold text-xs text-center">Insights</TableHead>
                  <TableHead className="text-foreground font-semibold text-xs text-center">Status</TableHead>
                  <TableHead className="text-foreground font-semibold text-xs text-center">Links</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(session => (
                  <TableRow
                    key={session.id}
                    className="border-border cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => onViewSession(session)}
                  >
                    <TableCell className="text-sm text-foreground font-medium max-w-[300px] truncate">{session.query}</TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </TableCell>
                    <TableCell className="text-sm text-foreground text-center">{session.paperCount}</TableCell>
                    <TableCell className="text-sm text-foreground text-center">{session.insightCount}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={cn('text-[10px]', session.status === 'complete' ? 'bg-accent/15 text-accent border-accent/30' : 'bg-primary/15 text-primary border-primary/30')}>
                        {session.status === 'complete' ? 'Complete' : 'In Progress'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        {session.notionUrl && (
                          <a href={session.notionUrl} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-muted-foreground hover:text-foreground">
                            <SiNotion className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {session.githubUrl && (
                          <a href={session.githubUrl} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-muted-foreground hover:text-foreground">
                            <FiGithub className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {!session.notionUrl && !session.githubUrl && <span className="text-xs text-muted-foreground">--</span>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  )
}

// ============================================================
// SCREEN: SETTINGS
// ============================================================
function SettingsScreen({ settings, onSave }: { settings: AppSettings; onSave: (s: AppSettings) => void }) {
  const [local, setLocal] = useState<AppSettings>(settings)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    onSave(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your default research and publishing preferences.</p>
      </div>

      {/* Notion Settings */}
      <Card className="border-border bg-card shadow-lg shadow-black/20">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <SiNotion className="w-4 h-4" />
            Notion Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div>
            <Label htmlFor="notion-workspace" className="text-xs text-muted-foreground">Default Workspace</Label>
            <Input id="notion-workspace" placeholder="My Workspace" value={local.notionWorkspace} onChange={e => setLocal(prev => ({ ...prev, notionWorkspace: e.target.value }))} className="bg-muted border-border text-foreground mt-1" />
          </div>
          <div>
            <Label htmlFor="notion-parent" className="text-xs text-muted-foreground">Default Parent Page</Label>
            <Input id="notion-parent" placeholder="Research Library" value={local.notionParentPage} onChange={e => setLocal(prev => ({ ...prev, notionParentPage: e.target.value }))} className="bg-muted border-border text-foreground mt-1" />
          </div>
        </CardContent>
      </Card>

      {/* GitHub Settings */}
      <Card className="border-border bg-card shadow-lg shadow-black/20">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiGithub className="w-4 h-4" />
            GitHub Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-4">
          <div>
            <Label htmlFor="github-repo" className="text-xs text-muted-foreground">Default Repository Name</Label>
            <Input id="github-repo" placeholder="my-research-repo" value={local.githubRepo} onChange={e => setLocal(prev => ({ ...prev, githubRepo: e.target.value }))} className="bg-muted border-border text-foreground mt-1" />
          </div>
        </CardContent>
      </Card>

      {/* Research Preferences */}
      <Card className="border-border bg-card shadow-lg shadow-black/20">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiSettings className="w-4 h-4" />
            Research Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs text-muted-foreground">Default Number of Papers</Label>
              <span className="text-sm font-semibold text-foreground">{local.defaultPaperCount}</span>
            </div>
            <Slider
              value={[local.defaultPaperCount]}
              onValueChange={val => { if (Array.isArray(val) && val.length > 0) setLocal(prev => ({ ...prev, defaultPaperCount: val[0] })) }}
              min={3}
              max={15}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
              <span>3</span>
              <span>15</span>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/30">
            <div>
              <p className="text-sm text-foreground">Auto-publish after research</p>
              <p className="text-xs text-muted-foreground">Automatically publish to configured platforms when research completes</p>
            </div>
            <Switch checked={local.autoPublish} onCheckedChange={val => setLocal(prev => ({ ...prev, autoPublish: val }))} />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
          <FiCheck className="w-4 h-4 mr-2" /> Save Settings
        </Button>
        {saved && <StatusBanner type="success" message="Settings saved successfully." />}
      </div>
    </div>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================
export default function Page() {
  // --- State ---
  const [currentScreen, setCurrentScreen] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleDataOn, setSampleDataOn] = useState(false)
  const [sessions, setSessions] = useState<ResearchSession[]>([])
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [activeSession, setActiveSession] = useState<ResearchSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState('')
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [publishing, setPublishing] = useState(false)
  const [publishStatus, setPublishStatus] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)

  // --- Load from localStorage ---
  useEffect(() => {
    setSessions(loadSessions())
    setSettings(loadSettings())
  }, [])

  // --- Persist sessions ---
  const updateSessions = useCallback((updater: (prev: ResearchSession[]) => ResearchSession[]) => {
    setSessions(prev => {
      const next = updater(prev)
      saveSessions(next)
      return next
    })
  }, [])

  // --- Research Handler ---
  const handleRunResearch = useCallback(async (query: string) => {
    setLoading(true)
    setErrorBanner(null)
    setActiveAgentId(ORCHESTRATOR_ID)

    // Animate progress stages
    let stageIndex = 0
    setLoadingStage(PROGRESS_STAGES[0])
    setLoadingProgress(5)
    const stageInterval = setInterval(() => {
      stageIndex = Math.min(stageIndex + 1, PROGRESS_STAGES.length - 1)
      setLoadingStage(PROGRESS_STAGES[stageIndex])
      setLoadingProgress(Math.min(10 + stageIndex * 16, 90))
    }, 8000)

    try {
      const result = await callAIAgent(query, ORCHESTRATOR_ID)
      clearInterval(stageInterval)
      setLoadingProgress(100)
      setLoadingStage('Research complete!')

      if (result.success) {
        const data = result?.response?.result || result?.response || {}
        const papers = Array.isArray(data.papers) ? data.papers : []
        const newSession: ResearchSession = {
          id: Date.now().toString(),
          query,
          date: new Date().toISOString(),
          status: 'complete',
          paperCount: papers.length,
          insightCount: papers.filter((p: PaperData) => p.key_findings).length,
          data: data as OrchestratorResponse,
        }
        updateSessions(prev => [newSession, ...prev])
        setActiveSession(newSession)
        setCurrentScreen('review')
      } else {
        setErrorBanner(result?.error ?? 'Research failed. Please try again.')
      }
    } catch (err) {
      clearInterval(stageInterval)
      setErrorBanner('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [updateSessions])

  // --- Publish Handler ---
  const handlePublish = useCallback(async (opts: { enableNotion: boolean; enableGithub: boolean; repoName: string; commitMessage: string }) => {
    if (!activeSession) return
    setPublishing(true)
    setPublishStatus(null)
    setActiveAgentId(PUBLISHER_ID)

    const sessionData = activeSession.data || {}
    const targets: string[] = []
    if (opts.enableNotion) targets.push('Notion')
    if (opts.enableGithub) targets.push('GitHub')

    const publishMessage = `Publish the following research to ${targets.join(' and ')}:
Topic: ${sessionData.research_query ?? activeSession.query}
Executive Summary: ${sessionData.executive_summary ?? ''}
Key Findings: ${sessionData.key_findings_section ?? ''}
Methodologies: ${sessionData.methodologies_section ?? ''}
Market Implications: ${sessionData.market_implications_section ?? ''}
Research Gaps: ${sessionData.research_gaps_section ?? ''}
Actionable Takeaways: ${sessionData.actionable_takeaways ?? ''}
Cross-Paper Themes: ${sessionData.cross_paper_themes ?? ''}
Entrepreneurial Implications: ${sessionData.entrepreneurial_implications ?? ''}
Citations: ${sessionData.citation_list ?? ''}
${opts.repoName ? `Repository Name: ${opts.repoName}` : ''}
${opts.commitMessage ? `Commit Message: ${opts.commitMessage}` : ''}`

    try {
      const result = await callAIAgent(publishMessage, PUBLISHER_ID)

      if (result.success) {
        const pubData = (result?.response?.result || result?.response || {}) as PublishResponse
        const updatedSession: ResearchSession = {
          ...activeSession,
          publishResult: pubData,
          notionUrl: pubData.notion_page_url || activeSession.notionUrl,
          githubUrl: pubData.github_url || activeSession.githubUrl,
        }
        setActiveSession(updatedSession)
        updateSessions(prev => prev.map(s => s.id === updatedSession.id ? updatedSession : s))
        setPublishStatus({ type: 'success', message: pubData.publish_summary || 'Research published successfully!' })
      } else {
        setPublishStatus({ type: 'error', message: result?.error ?? 'Publishing failed. Please try again.' })
      }
    } catch {
      setPublishStatus({ type: 'error', message: 'An unexpected error occurred during publishing.' })
    } finally {
      setPublishing(false)
      setActiveAgentId(null)
    }
  }, [activeSession, updateSessions])

  // --- View Session Handler ---
  const handleViewSession = useCallback((session: ResearchSession) => {
    setActiveSession(session)
    setPublishStatus(null)
    setCurrentScreen('review')
  }, [])

  // --- Settings Handler ---
  const handleSaveSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings)
    saveSettings(newSettings)
  }, [])

  return (
    <ErrorBoundary>
      <TooltipProvider>
        <div style={THEME_VARS} className="min-h-screen bg-background text-foreground flex font-sans">
          {/* Sidebar */}
          <Sidebar
            currentScreen={currentScreen === 'review' ? 'dashboard' : currentScreen}
            setCurrentScreen={(s) => { setCurrentScreen(s); setPublishStatus(null); setErrorBanner(null) }}
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />

          {/* Main Content */}
          <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
            {/* Top Bar */}
            <header className="border-b border-border bg-card px-6 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                {currentScreen === 'review' && (
                  <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('dashboard')} className="text-muted-foreground hover:text-foreground">
                    <FiChevronLeft className="w-4 h-4 mr-1" /> Back
                  </Button>
                )}
                <span className="text-xs text-muted-foreground capitalize">
                  {currentScreen === 'review' ? 'Research Review' : currentScreen}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
              </div>
            </header>

            {/* Content Area */}
            <ScrollArea className="flex-1">
              <main className="p-6 max-w-7xl mx-auto w-full">
                {/* Error Banner */}
                {errorBanner && (
                  <div className="mb-4">
                    <StatusBanner type="error" message={errorBanner} onDismiss={() => setErrorBanner(null)} />
                  </div>
                )}

                {/* Screen Router */}
                {currentScreen === 'dashboard' && (
                  <DashboardScreen
                    sessions={sessions}
                    onRunResearch={handleRunResearch}
                    loading={loading}
                    loadingStage={loadingStage}
                    loadingProgress={loadingProgress}
                    sampleDataOn={sampleDataOn}
                    onViewSession={handleViewSession}
                  />
                )}

                {currentScreen === 'review' && activeSession && (
                  <ResearchReviewScreen
                    session={activeSession}
                    onPublish={handlePublish}
                    publishing={publishing}
                    publishStatus={publishStatus}
                    setPublishStatus={setPublishStatus}
                    activeAgentId={activeAgentId}
                  />
                )}

                {currentScreen === 'review' && !activeSession && (
                  <Card className="border-border bg-card shadow-lg shadow-black/20">
                    <CardContent className="p-8 text-center">
                      <FiAlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">No session selected. Go to Dashboard and run a research query or select one from History.</p>
                      <Button variant="outline" className="mt-4 border-border text-foreground" onClick={() => setCurrentScreen('dashboard')}>Go to Dashboard</Button>
                    </CardContent>
                  </Card>
                )}

                {currentScreen === 'history' && (
                  <HistoryScreen
                    sessions={sessions}
                    sampleDataOn={sampleDataOn}
                    onViewSession={handleViewSession}
                  />
                )}

                {currentScreen === 'settings' && (
                  <SettingsScreen
                    settings={settings}
                    onSave={handleSaveSettings}
                  />
                )}
              </main>
            </ScrollArea>
          </div>
        </div>
      </TooltipProvider>
    </ErrorBoundary>
  )
}
