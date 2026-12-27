import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Inbox,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FORMAT_META } from '../data/presets';
import {
  AdminMemberDoc,
  GlobalInquiryDoc,
  SiteSeoConfigDoc,
  UserProfileDoc,
  addAdminMember,
  deleteInquiryForAdmin,
  listAdminMembers,
  listAllInquiriesForAdmin,
  listAllUsersForAdmin,
  removeAdminMember,
  saveSiteSeoConfig,
  updateInquiryStatus,
} from '../services/firestoreService';
import { formatBytes } from '../utils/imageProcessor';

interface AdminPanelProps {
  onBackHome: () => void;
}

type AdminTab = 'overview' | 'seo' | 'inquiries' | 'access';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackHome }) => {
  const { user, isAdmin, seoConfig, updateLocalSeoConfig, signInWithGoogle } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [usersList, setUsersList] = useState<UserProfileDoc[]>([]);
  const [inquiries, setInquiries] = useState<GlobalInquiryDoc[]>([]);
  const [admins, setAdmins] = useState<AdminMemberDoc[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // SEO form state
  const [seoTitle, setSeoTitle] = useState(
    seoConfig?.seoTitle ?? 'CrispScale – Resize, Compress & Convert Images Online Free'
  );
  const [seoDescription, setSeoDescription] = useState(
    seoConfig?.seoDescription ??
      'Resize, compress, and convert JPG, PNG, and WEBP images directly in your browser with CrispScale. Fast, free, and 100% private with zero server uploads.'
  );
  const [canonicalUrl, setCanonicalUrl] = useState(
    seoConfig?.canonicalUrl ?? `${window.location.origin}/`
  );
  const [googleSiteVerification, setGoogleSiteVerification] = useState(
    seoConfig?.googleSiteVerification ?? ''
  );
  const [allowIndexing, setAllowIndexing] = useState<boolean>(
    seoConfig?.allowIndexing ?? true
  );
  const [savingSeo, setSavingSeo] = useState(false);
  const [seoSavedNotice, setSeoSavedNotice] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Inquiry management state
  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'open' | 'resolved'>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Admin role state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  useEffect(() => {
    if (seoConfig) {
      setSeoTitle(seoConfig.seoTitle);
      setSeoDescription(seoConfig.seoDescription);
      setCanonicalUrl(seoConfig.canonicalUrl);
      setGoogleSiteVerification(seoConfig.googleSiteVerification);
      setAllowIndexing(seoConfig.allowIndexing);
    }
  }, [seoConfig]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const loadAdminData = async () => {
      try {
        const [usersData, inquiriesData, adminsData] = await Promise.all([
          listAllUsersForAdmin(),
          listAllInquiriesForAdmin(),
          listAdminMembers(),
        ]);
        if (!cancelled) {
          setUsersList(usersData);
          setInquiries(inquiriesData);
          setAdmins(adminsData);
          const initialDrafts: Record<string, string> = {};
          for (const inq of inquiriesData) {
            initialDrafts[inq.id] = inq.adminNote ?? '';
          }
          setNoteDrafts(initialDrafts);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to load admin console data.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadAdminData();
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  if (!user) {
    return (
      <main className="bg-slate-50 py-16 dark:bg-[#090D16]">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
            <Shield className="mx-auto h-8 w-8 text-blue-600 dark:text-blue-400" />
            <h1 className="font-display mt-4 text-xl font-bold text-slate-950 dark:text-white">
              Admin Panel Sign-In Required
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Sign in with an authorized Google administrator account to manage SEO settings, review user inquiries, and inspect platform optimization metrics.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Sign In with Google
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Back Home
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="bg-slate-50 py-16 dark:bg-[#090D16]">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
            <Shield className="mx-auto h-8 w-8 text-amber-600 dark:text-amber-400" />
            <h1 className="font-display mt-4 text-xl font-bold text-slate-950 dark:text-white">
              Administrator Access Restricted
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your account ({user.email}) does not currently have admin privileges. Ask an existing administrator to add your UID (<span className="font-mono">{user.uid}</span>) to the admin directory.
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="mt-6 h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Return to Image Resizer
            </button>
          </div>
        </div>
      </main>
    );
  }

  const totalImages = usersList.reduce((acc, u) => acc + u.totalImagesOptimized, 0);
  const totalSaved = usersList.reduce((acc, u) => acc + u.totalBytesSaved, 0);
  const openInquiriesCount = inquiries.filter((i) => i.status === 'open').length;

  const filteredInquiries = inquiries.filter((i) =>
    inquiryFilter === 'all' ? true : i.status === inquiryFilter
  );

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSeo(true);
    setSeoSavedNotice(null);
    setError(null);
    try {
      const nextConfig: SiteSeoConfigDoc = {
        seoTitle: seoTitle.trim(),
        seoDescription: seoDescription.trim(),
        canonicalUrl: canonicalUrl.trim(),
        googleSiteVerification: googleSiteVerification.trim(),
        allowIndexing,
      };
      await saveSiteSeoConfig(user.uid, nextConfig);
      updateLocalSeoConfig(nextConfig);
      setSeoSavedNotice('SEO metadata saved to Firestore and applied live.');
      window.setTimeout(() => setSeoSavedNotice(null), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save SEO settings.');
    } finally {
      setSavingSeo(false);
    }
  };

  const downloadSitemapXml = () => {
    const cleanBase = canonicalUrl.replace(/\/+$/, '');
    const today = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${cleanBase}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadSitemapTxt = () => {
    const cleanBase = canonicalUrl.replace(/\/+$/, '');
    const txt = `${cleanBase}/\n`;
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleInquiryStatus = async (inquiry: GlobalInquiryDoc) => {
    const nextStatus = inquiry.status === 'open' ? 'resolved' : 'open';
    const note = noteDrafts[inquiry.id] ?? '';
    await updateInquiryStatus(inquiry.id, nextStatus, note);
    setInquiries((prev) =>
      prev.map((item) =>
        item.id === inquiry.id ? { ...item, status: nextStatus, adminNote: note } : item
      )
    );
  };

  const handleSaveInquiryNote = async (inquiry: GlobalInquiryDoc) => {
    const note = noteDrafts[inquiry.id] ?? '';
    await updateInquiryStatus(inquiry.id, inquiry.status, note);
    setInquiries((prev) =>
      prev.map((item) => (item.id === inquiry.id ? { ...item, adminNote: note } : item))
    );
  };

  const handleDeleteInquiry = async (id: string) => {
    await deleteInquiryForAdmin(id);
    setInquiries((prev) => prev.filter((i) => i.id !== id));
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim()) return;
    setAddingAdmin(true);
    setError(null);
    try {
      const added = await addAdminMember(user.uid, newAdminUid.trim());
      setAdmins((prev) => [...prev.filter((a) => a.uid !== added.uid), added]);
      setNewAdminUid('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add admin.');
    } finally {
      setAddingAdmin(false);
    }
  };

  return (
    <main className="bg-slate-50 py-10 sm:py-12 dark:bg-[#090D16]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-950 sm:text-3xl dark:text-white">
              CrispScale Admin Console
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Manage Google Search indexing metadata, contact inquiries, and real optimization activity.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Admin sections"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800/80"
          >
            {(
              [
                ['overview', 'Overview', BarChart3],
                ['seo', 'Google Search & SEO', Globe],
                ['inquiries', `Inquiries (${openInquiriesCount})`, Inbox],
                ['access', 'Admin Access', Shield],
              ] as const
            ).map(([tab, label, Icon]) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {/* Tab 1: Overview & Real User Metrics */}
        {activeTab === 'overview' && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Signed-In Accounts
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {loading ? '—' : usersList.length}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Images Optimized
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold text-slate-950 tabular-nums dark:text-white">
                  {loading ? '—' : totalImages}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Cumulative Bandwidth Saved
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                  {loading ? '—' : formatBytes(totalSaved)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Open Support Inquiries
                </div>
                <div className="mt-1.5 font-mono text-2xl font-bold text-blue-600 tabular-nums dark:text-blue-400">
                  {loading ? '—' : openInquiriesCount}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Account Optimization Summary
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Privacy-preserving aggregate counts (user email addresses remain isolated in private storage).
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3">User</th>
                      <th className="px-5 py-3">Default Format</th>
                      <th className="px-5 py-3 text-right">Default Quality</th>
                      <th className="px-5 py-3 text-right">Images Optimized</th>
                      <th className="px-5 py-3 text-right">Bytes Saved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {usersList.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-6 text-center text-xs text-slate-500 dark:text-slate-400"
                        >
                          {loading ? 'Loading account metrics...' : 'No signed-in user profiles recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      usersList.map((u) => (
                        <tr
                          key={u.uid}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                        >
                          <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                            <div>{u.displayName}</div>
                            <div className="font-mono text-[11px] text-slate-400">
                              {u.uid.slice(0, 12)}…
                            </div>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {FORMAT_META[u.defaultFormat]?.label ?? 'WEBP'}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                            {u.defaultQuality}%
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                            {u.totalImagesOptimized}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {formatBytes(u.totalBytesSaved)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Google Search Listing & SEO Configuration */}
        {activeTab === 'seo' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleSaveSeo}
              className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Search Engine Metadata &amp; Verification
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Updates live document title, meta description, canonical link, robots indexing directive, and Google Search Console verification tag.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="seo-title"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Page Title (30–60 chars recommended)
                  </label>
                  <input
                    id="seo-title"
                    type="text"
                    required
                    minLength={5}
                    maxLength={80}
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <div className="mt-1 text-right font-mono text-[11px] text-slate-400 tabular-nums">
                    {seoTitle.length} / 80
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="seo-desc"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Meta Description (120–160 chars recommended)
                  </label>
                  <textarea
                    id="seo-desc"
                    rows={3}
                    required
                    minLength={20}
                    maxLength={200}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <div className="mt-1 text-right font-mono text-[11px] text-slate-400 tabular-nums">
                    {seoDescription.length} / 200
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="seo-canonical"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Canonical Production URL
                  </label>
                  <input
                    id="seo-canonical"
                    type="url"
                    required
                    maxLength={250}
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="seo-gsc"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Google Search Console Verification Token
                  </label>
                  <input
                    id="seo-gsc"
                    type="text"
                    maxLength={120}
                    value={googleSiteVerification}
                    onChange={(e) => setGoogleSiteVerification(e.target.value)}
                    placeholder="e.g. abc123XYZ_verification_code"
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Paste the content token from Google Search Console&apos;s HTML tag verification method.
                  </p>
                </div>

                <label className="flex items-center gap-2.5 pt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={allowIndexing}
                    onChange={(e) => setAllowIndexing(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Allow search engines to index this website (`index, follow`)</span>
                </label>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                {seoSavedNotice ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{seoSavedNotice}</span>
                  </span>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Stored in Firestore `siteConfig/seo`
                  </span>
                )}
                <button
                  type="submit"
                  disabled={savingSeo}
                  className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {savingSeo ? 'Saving...' : 'Save SEO Settings'}
                </button>
              </div>
            </form>

            {/* Google Search Console Submission Guide */}
            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  List Website on Google Search
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  `robots.txt`, `sitemap.xml`, `sitemap.txt`, Open Graph tags, and Schema.org structured data are live on your site. Complete these steps to submit your URL to Google:
                </p>

                <ol className="mt-4 space-y-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  <li>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      1. Publish your app
                    </span>{' '}
                    to a public URL and verify your `robots.txt`, `sitemap.xml`, and `sitemap.txt` are reachable.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      2. Add Property in Google Search Console
                    </span>{' '}
                    using the URL-prefix option and paste the verification token into the field on the left.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      3. Submit Sitemap URL
                    </span>{' '}
                    (`sitemap.xml` or `sitemap.txt`) and run URL Inspection → Request Indexing.
                  </li>
                </ol>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <a
                    href="./sitemap.xml"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>View sitemap.xml</span>
                  </a>
                  <a
                    href="./sitemap.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>View sitemap.txt</span>
                  </a>
                  <a
                    href="./robots.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>View robots.txt</span>
                  </a>
                  <button
                    type="button"
                    onClick={downloadSitemapXml}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export sitemap.xml</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadSitemapTxt}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export sitemap.txt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(
                        `${canonicalUrl.replace(/\/+$/, '')}/sitemap.txt`
                      );
                      setCopiedUrl(true);
                      window.setTimeout(() => setCopiedUrl(false), 2000);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{copiedUrl ? 'Copied!' : 'Copy sitemap.txt URL'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Contact Inquiries Inbox */}
        {activeTab === 'inquiries' && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Submitted Inquiries
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Review user feedback and preset requests submitted from the Contact page.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['all', 'open', 'resolved'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setInquiryFilter(f)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold capitalize ${
                      inquiryFilter === f
                        ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredInquiries.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No {inquiryFilter === 'all' ? '' : inquiryFilter} inquiries found.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredInquiries.map((inq) => (
                  <div key={inq.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                          <span>{inq.name}</span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span className="font-medium text-blue-600 dark:text-blue-400">
                            {inq.topic}
                          </span>
                          <span aria-hidden="true" className="text-slate-400">
                            ·
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              inq.status === 'resolved'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {inq.status === 'resolved' ? 'Resolved' : 'Open'}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                          {inq.message}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleInquiryStatus(inq)}
                          className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {inq.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete inquiry from ${inq.name}`}
                          onClick={() => void handleDeleteInquiry(inq.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        maxLength={500}
                        value={noteDrafts[inq.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [inq.id]: e.target.value,
                          }))
                        }
                        placeholder="Internal admin note..."
                        className="h-8 flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveInquiryNote(inq)}
                        className="h-8 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Admin Role Directory */}
        {activeTab === 'access' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Grant Administrator Access
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Add a verified user&apos;s Firebase UID to the `/admins` Firestore directory. Your own UID is{' '}
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {user.uid}
                </span>
                .
              </p>

              <form onSubmit={handleAddAdmin} className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="admin-uid-input"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Firebase User UID
                  </label>
                  <input
                    id="admin-uid-input"
                    type="text"
                    required
                    maxLength={128}
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="e.g. a1B2c3D4e5F6..."
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={addingAdmin || !newAdminUid.trim()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{addingAdmin ? 'Adding...' : 'Add Admin UID'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Active Admin Directory
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Primary owner email (rajeshkolhe766@gmail.com) is bootstrapped in Firestore rules alongside explicit UIDs below.
              </p>

              <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {admins.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 dark:text-slate-400">
                    No additional UIDs added yet.
                  </div>
                ) : (
                  admins.map((admin) => (
                    <div
                      key={admin.uid}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono text-xs font-semibold text-slate-900 dark:text-white">
                          {admin.uid}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          Granted by {admin.grantedBy.slice(0, 12)}…
                        </div>
                      </div>
                      {admin.uid !== user.uid && (
                        <button
                          type="button"
                          onClick={async () => {
                            await removeAdminMember(admin.uid);
                            setAdmins((prev) => prev.filter((a) => a.uid !== admin.uid));
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Revoke</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
