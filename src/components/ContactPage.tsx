import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { submitContactInquiry } from '../services/firestoreService';

interface ContactPageProps {
  onBackHome: () => void;
}

type InquiryTopic =
  | 'General Feedback'
  | 'Preset Request'
  | 'Bug Report'
  | 'Privacy Inquiry';

export const ContactPage: React.FC<ContactPageProps> = ({ onBackHome }) => {
  const { user } = useAuth();

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState<InquiryTopic>('General Feedback');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [savedToCloud, setSavedToCloud] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) {
      next.name = 'Please enter your name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please include at least 10 characters in your message.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (user) {
        await submitContactInquiry(user.uid, {
          name: name.trim(),
          topic,
          message: message.trim(),
        });
        setSavedToCloud(true);
      } else {
        setSavedToCloud(false);
      }
      setSubmitted(true);
    } catch (err) {
      setErrors({
        submit:
          err instanceof Error
            ? err.message
            : 'Unable to submit your inquiry right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setName(user?.displayName || '');
    setEmail(user?.email || '');
    setTopic('General Feedback');
    setMessage('');
    setErrors({});
    setSubmitted(false);
    setSavedToCloud(false);
  };

  return (
    <main className="bg-slate-50 py-14 sm:py-20 dark:bg-[#090D16]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Info Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Contact Us
            </p>
            <h1
              className="font-display mt-3 text-balance font-extrabold tracking-tight text-slate-950 dark:text-white"
              style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', lineHeight: 1.12 }}
            >
              Get in Touch with CrispScale
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Suggest a new social media dimension preset, report a browser rendering quirk, or share feedback on our image compression tools.
            </p>

            <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Direct Email
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                    support@crispscale.app
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Typical Response Time
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Within 1–2 business days for bug reports and feature suggestions.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              {submitted ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h2 className="font-display mt-4 text-xl font-bold text-slate-950 dark:text-white">
                    Message Received
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                    Thanks, {name}. Your note regarding{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {topic}
                    </span>{' '}
                    {savedToCloud
                      ? 'has been saved to your account inquiries in Firestore.'
                      : `has been recorded for ${email}.`}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={onBackHome}
                      className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Back to Image Resizer
                    </button>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      Send Another Note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      maxLength={100}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="Alex Morgan"
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                      }}
                      placeholder="alex@example.com"
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-950 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500"
                    >
                      <option value="General Feedback">General Feedback</option>
                      <option value="Preset Request">Social Media Preset Request</option>
                      <option value="Bug Report">Report an Issue</option>
                      <option value="Privacy Inquiry">Privacy &amp; Security Question</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      maxLength={2000}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                      }}
                      placeholder="Tell us how we can help improve CrispScale..."
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-blue-500"
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {errors.submit && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {errors.submit}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
