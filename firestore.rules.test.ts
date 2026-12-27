/**
 * Dirty Dozen Security Payload Verification Suite
 * Mirrors the exact invariants enforced by firestore.rules and firebase-blueprint.json.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated profile read',
    operation: 'get',
    path: '/users/user_alice',
    auth: null,
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Cross-user PII read (even by admin)',
    operation: 'get',
    path: '/users/user_alice/private/info',
    auth: { uid: 'admin_uid', email: 'rajeshkolhe766@gmail.com', emailVerified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Admin email spoofing with unverified token',
    operation: 'create',
    path: '/siteConfig/seo',
    auth: { uid: 'spoof_uid', email: 'rajeshkolhe766@gmail.com', emailVerified: false },
    payload: {
      seoTitle: 'Hijacked Title',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Self-assigned admin privilege escalation',
    operation: 'create',
    path: '/admins/user_bob',
    auth: { uid: 'user_bob', email: 'bob@example.com', emailVerified: true },
    payload: {
      uid: 'user_bob',
      grantedBy: 'user_bob',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Non-admin write to SEO configuration',
    operation: 'update',
    path: '/siteConfig/seo',
    auth: { uid: 'user_bob', email: 'bob@example.com', emailVerified: true },
    payload: {
      seoTitle: 'Unauthorized SEO Edit',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Owner UID spoofing on preset creation',
    operation: 'create',
    path: '/users/user_alice/presets/preset_1',
    auth: { uid: 'user_alice', emailVerified: true },
    payload: {
      ownerId: 'user_bob',
      name: 'Blog Banner',
      width: 1200,
      height: 630,
      format: 'image/webp',
      quality: 85,
      fitMode: 'crop',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Shadow field privilege escalation (isAdmin)',
    operation: 'create',
    path: '/users/user_alice',
    auth: { uid: 'user_alice', emailVerified: true },
    payload: {
      uid: 'user_alice',
      displayName: 'Alice',
      defaultFormat: 'image/webp',
      defaultQuality: 85,
      totalBytesSaved: 0,
      totalImagesOptimized: 0,
      isAdmin: true,
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'User spoofing resolved status on new inquiry',
    operation: 'create',
    path: '/inquiries/inq_1',
    auth: { uid: 'user_alice', emailVerified: true },
    payload: {
      ownerId: 'user_alice',
      name: 'Alice',
      topic: 'General Feedback',
      message: 'Attempting to inject admin note directly.',
      status: 'resolved',
      adminNote: 'Bypassed',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Path ID poisoning with invalid characters',
    operation: 'create',
    path: '/users/user_alice/presets/bad$id!script',
    auth: { uid: 'user_alice', emailVerified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Out-of-bounds width (999999)',
    operation: 'create',
    path: '/users/user_alice/presets/preset_2',
    auth: { uid: 'user_alice', emailVerified: true },
    payload: {
      ownerId: 'user_alice',
      name: 'Oversized',
      width: 999999,
      height: 800,
      format: 'image/jpeg',
      quality: 85,
      fitMode: 'stretch',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Forged historical timestamp',
    operation: 'create',
    path: '/users/user_alice/history/hist_1',
    auth: { uid: 'user_alice', emailVerified: true },
    payload: {
      ownerId: 'user_alice',
      filename: 'photo.jpg',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Orphaned preset write without parent user doc',
    operation: 'create',
    path: '/users/user_ghost/presets/preset_4',
    auth: { uid: 'user_ghost', emailVerified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
