"use client";
import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import {
  Info,
  CodeXml,
  Play,
  Cpu,
  Activity,
  Layers,
  ExternalLink,
  CheckCircle2,
  RefreshCw,
  Server,
  Zap,
  Globe2,
  FileCode2,
  Terminal,
  Eye,
  X,
  Search,
  BellRing,
  Compass
} from 'lucide-react';

export default function Dashboard() {
  const [apps, setApps] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [logs, setLogs] = useState('');
  const [status, setStatus] = useState(null);
  const [deployerStatus, setDeployerStatus] = useState(null);
  const [seoStatus, setSeoStatus] = useState(null);
  const [triggering, setTriggering] = useState(false);
  const [triggerMsg, setTriggerMsg] = useState('');
  const [copiedSlug, setCopiedSlug] = useState(null);
  const [copyError, setCopyError] = useState(null);
  const [previewSubdomain, setPreviewSubdomain] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchData = () => {
    fetch('/api/apps')
      .then(res => res.json())
      .then(data => setApps(Array.isArray(data) ? data : []))
      .catch(() => setApps([]));

    fetch('/api/routes')
      .then(res => res.json())
      .then(data => setRoutes(Array.isArray(data) ? data : []))
      .catch(() => setRoutes([]));

    fetch('/api/pipeline/status')
      .then(res => res.json())
      .then(data => setStatus(data))
      .catch(() => setStatus(null));

    fetch('/api/deployer/status')
      .then(res => res.json())
      .then(res => res.success && setDeployerStatus(res.data))
      .catch(() => setDeployerStatus(null));

    fetch('/api/seo')
      .then(res => res.json())
      .then(res => res.success && setSeoStatus(res.seo))
      .catch(() => setSeoStatus(null));

    fetch('/api/logs')
      .then(res => res.text())
      .then(data => setLogs(data))
      .catch(() => setLogs(''));
  };

  useEffect(() => {
    fetchData();
    // Poll every live endpoint every 5 seconds so pipeline, deployer, SEO, and logs stay consistent.
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const triggerPipeline = async (dryRun = false) => {
    setTriggering(true);
    setTriggerMsg('');
    try {
      const res = await fetch('/api/pipeline/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dryRun })
      });
      const data = await res.json();
      if (data.success) {
        setTriggerMsg(`Cycle launched (${dryRun ? 'Dry-Run' : 'Live'}, PID: ${data.pid || 'queued'}).`);
      } else {
        setTriggerMsg(`Failed: ${data.error}`);
      }
    } catch (err) {
      setTriggerMsg(`Error: ${err.message}`);
    } finally {
      setTriggering(false);
      setTimeout(fetchData, 1000);
    }
  };

  const triggerTestWebhook = async () => {
    setTriggering(true);
    setTriggerMsg('');
    try {
      const res = await fetch('/api/pipeline/webhook-test', {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        setTriggerMsg(`Webhook test alert dispatched (${data.result.method || 'mock'} mode).`);
      } else {
        setTriggerMsg(`Webhook alert failed: ${data.error}`);
      }
    } catch (err) {
      setTriggerMsg(`Error: ${err.message}`);
    } finally {
      setTriggering(false);
      setTimeout(fetchData, 1000);
    }
  };

  const copyIframe = async (subdomain, slug) => {
    const key = slug || subdomain;
    const snippet = `<iframe src="https://${subdomain}" width="100%" height="600px" style="border: none; border-radius: 8px;"></iframe>`;
    setCopyError(null);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(snippet);
      } else if (typeof document !== 'undefined') {
        const ta = document.createElement('textarea');
        ta.value = snippet;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('copy unavailable');
      } else {
        throw new Error('clipboard unavailable');
      }
      setCopiedSlug(key);
      setTimeout(() => setCopiedSlug(null), 3000);
    } catch {
      setCopyError(key);
      setTimeout(() => setCopyError(null), 3000);
    }
  };

  const filteredRoutes = routes.filter(r =>
    !searchQuery ||
    r.slug?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.subdomain?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredApps = apps.filter(a =>
    !searchQuery ||
    a.app_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <TooltipProvider>
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">WebApp Factory Dashboard</h1>
          <p className="text-muted-foreground text-lg">Monitoring active pipelines, processed utilities, dynamic deployments, and live daemon logs.</p>
        </div>

        {/* Quick Trigger Controls — primary actions first */}
          <div className="flex flex-wrap items-center gap-3">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => triggerPipeline(false)}
                  disabled={triggering}
                  aria-label="Run factory cycle (discovery, generation, deployment)"
                  title={triggering ? "Factory cycle running — wait for completion" : "Run discovery, generation, and deployment now"}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-1.5 shadow-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Run Factory Cycle
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Immediately trigger discovery scraper, LLM code generator, and Vercel subdomain deployment.</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => triggerPipeline(true)}
                  disabled={triggering}
                  aria-label="Dry run factory cycle without deploying"
                  title={triggering ? "Factory cycle running — wait for completion" : "Test discovery and generation without live deploy"}
                  variant="outline"
                  className="border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center gap-1.5"
                >
                  <Zap className="h-4 w-4 text-amber-400" />
                  Dry Run
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Test discovery and code generation without deploying to live production subdomains or updating SEO sitemaps.</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={triggerTestWebhook}
                  disabled={triggering}
                  aria-label="Send test webhook alert"
                  title={triggering ? "Factory cycle running — wait for completion" : "Dispatch a test Discord or Slack alert"}
                  variant="outline"
                  className="border-slate-700 bg-slate-900 hover:bg-slate-800 text-purple-300 flex items-center gap-1.5"
                >
                  <BellRing className="h-4 w-4 text-purple-400" />
                  Test Webhook
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Dispatch a test alert to the configured Discord or Slack webhook channel.</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={fetchData}
                  variant="ghost"
                  size="icon"
                  aria-label="Refresh dashboard data now"
                  title="Refresh status, routes, backlog, and logs now"
                  className="text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Manually refresh live status, routes, discovered backlog, and logs.</p>
              </TooltipContent>
            </Tooltip>
          </div>

        {triggerMsg && (
          <div className="p-3 bg-blue-950/60 border border-blue-800/80 rounded-md text-sm text-blue-300 flex items-center justify-between">
            <span>{triggerMsg}</span>
            <button onClick={() => setTriggerMsg('')} className="text-xs text-blue-400 hover:underline">Dismiss</button>
          </div>
        )}

        {/* Global Filter Bar */}
        <div className="flex items-center gap-3 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
          <Search className="h-4 w-4 text-slate-400 ml-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deployed utilities or backlog by name or slug..."
            aria-label="Search deployed utilities or backlog"
            className="bg-transparent border-0 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none w-full"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800"
            >
              Clear
            </button>
          )}
        </div>

        {/* High-Value Metric Counters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-1.5">
                <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Live Subdomains
                </CardTitle>
                <Tooltip>
                  <TooltipTrigger><Info className="h-3 w-3 text-slate-500" /></TooltipTrigger>
                  <TooltipContent>
                    <p>Mode: {deployerStatus?.mode || 'simulated-mock'} | Wildcard: {deployerStatus?.wildcardDomain || '*.utilityhub.com'}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Globe2 className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold text-white">{routes.length}</div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
                  {deployerStatus?.mode === 'live-api' ? 'Vercel Live' : 'Vercel Mock'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Multi-tenant deployed widgets</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Discovered Utilities
              </CardTitle>
              <FileCode2 className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{apps.length}</div>
              <p className="text-xs text-slate-400 mt-1">Feasible micro-tools analyzed</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                SEO & Sitemap
              </CardTitle>
              <Compass className="h-4 w-4 text-cyan-400" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold text-cyan-400">{seoStatus ? seoStatus.urlCount : '—'}</div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border font-mono ${seoStatus ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                  {seoStatus ? 'Sitemap OK' : 'Unknown'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {seoStatus?.indexingMode || 'Unknown — API returned null'}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Daemon Health
              </CardTitle>
              <Activity className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${status ? (status.daemonOnline ? 'text-emerald-400' : 'text-red-400') : 'text-slate-400'}`}>
                {status ? (status.daemonOnline ? 'Active' : 'Stopped') : 'Unknown'}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {status ? `Node cron: ${status.cronScheduled ? 'Scheduled' : 'Not scheduled'} · Every 6 hours` : 'Status unavailable — API returned null'}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Host Memory & Uptime
              </CardTitle>
              <Server className="h-4 w-4 text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {status?.memoryUsageMB ? `${status.memoryUsageMB} MB` : 'Unknown'}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {status ? `Uptime ${Math.floor((status.uptimeSeconds || 0) / 60)}m · ${status.nodeVersion || ''} · ${status.hostname || ''}`.trim() : 'Status unavailable — API returned null'}
              </p>
              <CardDescription>Host resources for the factory daemon (backlog lives in its own section below).</CardDescription>
            </CardContent>
          </Card>

          {/* Routes Table */}
          <Card className="shadow-sm">
            <CardHeader className="bg-slate-50/50 border-b pb-4">
               <div className="flex items-center gap-2">
                 <CardTitle>Active Subdomain Deployments</CardTitle>
                 <Tooltip>
                   <TooltipTrigger><Info className="h-4 w-4 text-slate-400" /></TooltipTrigger>
                   <TooltipContent>
                     <p>Live web URLs dynamically provisioned via the Vercel API. Click the link to view the generated Vanilla JS utility.</p>
                   </TooltipContent>
                 </Tooltip>
              </div>
              <CardDescription>Currently hosted generated utilities.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Project ID</TableHead>
                    <TableHead>Project Slug</TableHead>
                    <TableHead className="text-right">Live Subdomain Route</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                   {routes.length === 0 ? (
                      <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No active routes found.</TableCell></TableRow>
                  ) : (
                      routes.map(route => (
                          <TableRow key={route.id}>
                              <TableCell className="font-medium">{route.id}</TableCell>
                              <TableCell>{route.slug}</TableCell>
                              <TableCell className="text-right">
                                  <a href={`https://${route.subdomain}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1">
                                      {route.subdomain}
                                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-external-link"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
                                  </a>
                              </TableCell>
                          </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Highest-Value Primary Section: Live Deployments & Embed Snippets */}
        <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-md">
          <CardHeader className="border-b border-slate-800/80 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe2 className="h-5 w-5 text-blue-400" />
                <CardTitle className="text-lg text-white">Live Subdomain Deployments & Embed Codes</CardTitle>
                <Tooltip>
                  <TooltipTrigger><Info className="h-4 w-4 text-slate-400" /></TooltipTrigger>
                  <TooltipContent>
                    <p>Generated Single-File HTML/Tailwind/JS utilities deployed via Vercel API with wildcard routing. Click Copy Iframe to embed in Notion or any CMS.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-800/60 px-2 py-1 rounded">
                {filteredRoutes.length} of {routes.length} Active Routes
              </span>
            </div>
            <CardDescription className="text-slate-400">
              High-value client-side web utilities ready for immediate web traffic and iframe distribution.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableHead className="text-slate-400">Utility Slug</TableHead>
                  <TableHead className="text-slate-400">Live Production URL</TableHead>
                  <TableHead className="text-slate-400 text-center">Deployed At</TableHead>
                  <TableHead className="text-slate-400 text-right">Embed Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoutes.length === 0 ? (
                  <TableRow className="border-slate-800 hover:bg-transparent">
                    <TableCell colSpan={4} className="text-center text-slate-500 py-10">
                      No matching subdomain deployments found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRoutes.map(route => (
                    <TableRow key={route.id} className="border-slate-800/60 hover:bg-slate-800/40">
                      <TableCell className="font-mono text-sm text-slate-300 font-medium">
                        {route.slug}
                      </TableCell>
                      <TableCell>
                        <a
                          href={`https://${route.subdomain}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-400 hover:text-blue-300 hover:underline inline-flex items-center gap-1.5 font-medium text-sm"
                        >
                          {route.subdomain}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </TableCell>
                      <TableCell className="text-center text-xs text-slate-400 font-mono">
                        {route.deployed_at || 'Active'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setPreviewSubdomain(previewSubdomain === route.subdomain ? null : route.subdomain)}
                            className="text-xs inline-flex items-center gap-1.5 py-1.5 px-2.5 rounded-md transition-all font-medium border bg-blue-950/60 hover:bg-blue-900/60 text-blue-300 border-blue-700/60"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            {previewSubdomain === route.subdomain ? 'Close' : 'Preview'}
                          </button>
                          <button
                            onClick={() => copyIframe(route.subdomain, route.slug)}
                            aria-label={copyError === route.slug ? 'Copy failed — clipboard unavailable' : 'Copy iframe embed snippet'}
                            title={copyError === route.slug ? 'Copy failed — clipboard unavailable, copy manually' : 'Copy iframe embed snippet'}
                            className={`text-xs inline-flex items-center gap-1.5 py-1.5 px-3 rounded-md transition-all font-medium border ${
                              copyError === route.slug
                                ? 'bg-red-600/20 text-red-300 border-red-500/40'
                                : copiedSlug === route.slug
                                ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            }`}
                          >
                            {copyError === route.slug ? (
                              <>
                                <X className="h-3.5 w-3.5 text-red-400" />
                                Copy failed
                              </>
                            ) : copiedSlug === route.slug ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <CodeXml className="h-3.5 w-3.5 text-slate-400" />
                                Copy Iframe
                              </>
                            )}
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Embedded Live Sandbox Drawer */}
            {previewSubdomain && (
              <div className="mt-4 p-4 border border-blue-500/30 bg-slate-950/80 rounded-lg space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-blue-400" />
                    <span className="text-sm font-semibold text-white">Live Sandbox Preview:</span>
                    <span className="text-xs font-mono text-blue-400">{previewSubdomain}</span>
                  </div>
                  <button
                    onClick={() => setPreviewSubdomain(null)}
                    aria-label="Close sandbox preview"
                    title="Close sandbox preview"
                    className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="bg-white rounded-md overflow-hidden border border-slate-800 h-96">
                  <iframe
                    src={`https://${previewSubdomain}`}
                    title={previewSubdomain}
                    className="w-full h-full border-0"
                    sandbox="allow-scripts allow-forms allow-same-origin"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Sandboxed in isolated iframe container to prevent DOM/CSS bleed. Supports live testing and interactive validation.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mid-Section: Discovered & Processed Apps */}
        <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-md">
          <CardHeader className="border-b border-slate-800/80 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-purple-400" />
                <CardTitle className="text-lg text-white">Discovered App Store Backlog</CardTitle>
                <Tooltip>
                  <TooltipTrigger><Info className="h-4 w-4 text-slate-400" /></TooltipTrigger>
                  <TooltipContent>
                    <p>Scraped via Playwright from Apple App Store, Product Hunt, and prompt directories. Filtered for feasibility by Gemini Flash to guarantee client-side execution.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-800/60 px-2 py-1 rounded">
                {filteredApps.length} of {apps.length} Ingested
              </span>
            </div>
            <CardDescription className="text-slate-400">
              Apps filtered and deduplicated by the discovery engine.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-800 hover:bg-transparent">
                  <TableHead className="w-[80px] text-slate-400">ID</TableHead>
                  <TableHead className="text-slate-400">Target Micro-Utility Name</TableHead>
                  <TableHead className="text-slate-400 text-right">Processed Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApps.length === 0 ? (
                  <TableRow className="border-slate-800 hover:bg-transparent">
                    <TableCell colSpan={3} className="text-center text-slate-500 py-8">
                      No matching applications found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredApps.map(app => (
                    <TableRow key={app.id} className="border-slate-800/60 hover:bg-slate-800/40">
                      <TableCell className="font-mono text-xs text-slate-400">{app.id}</TableCell>
                      <TableCell className="font-medium text-slate-200">{app.app_name}</TableCell>
                      <TableCell className="text-right text-xs text-slate-400 font-mono">
                        {app.processed_at ? new Date(app.processed_at).toLocaleString() : 'Recent'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Live Daemon Logs Section */}
        <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-md">
          <CardHeader className="border-b border-slate-800/80 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-emerald-400" />
                <CardTitle className="text-lg text-white">Autonomous Daemon Console Logs</CardTitle>
                <Tooltip>
                  <TooltipTrigger><Info className="h-4 w-4 text-slate-400" /></TooltipTrigger>
                  <TooltipContent>
                    <p>Live stream of Winston logs (`factory.log`), tracing scrapers, LLM code generation, healing loops, syntax checks, and sitemap indexing.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs text-slate-400 font-mono">Polls every 5s</span>
              </div>
            </div>
            <CardDescription className="text-slate-400">
              Near real-time terminal execution output and error tracking (polls every 5 seconds).
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <pre className="bg-slate-950 text-emerald-400 p-4 rounded-lg h-72 overflow-y-auto font-mono text-xs whitespace-pre-wrap break-words border border-slate-800 shadow-inner leading-relaxed">
              {logs || 'No daemon logs recorded yet. Run a factory cycle or start the scheduler to view output.'}
            </pre>
          </CardContent>
        </Card>

      </div>
    </TooltipProvider>
  );
}
