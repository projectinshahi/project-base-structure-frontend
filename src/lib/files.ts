import { formatFileSize } from './format';

export interface FileRules {
  /** Same syntax as the input's `accept`: "image/*,.pdf,application/pdf". Empty = anything. */
  accept?: string;
  /** Bytes. */
  maxSize?: number;
  maxFiles?: number;
}

export interface FileRejection {
  file: File;
  reason: string;
}

function matchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) =>
    rule.startsWith('.')
      ? name.endsWith(rule)
      : rule.endsWith('/*')
        ? type.startsWith(rule.slice(0, -1))
        : type === rule,
  );
}

/**
 * Client-side checks before upload (type, size, count) — for quick feedback only. The backend
 * verifies the real content type and limits again.
 */
export function validateFiles(
  incoming: readonly File[],
  rules: FileRules,
  alreadySelected = 0,
): { accepted: File[]; rejected: FileRejection[] } {
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const file of incoming) {
    if (rules.accept && !matchesAccept(file, rules.accept)) {
      rejected.push({ file, reason: 'This file type isn’t allowed' });
    } else if (rules.maxSize !== undefined && file.size > rules.maxSize) {
      rejected.push({ file, reason: `Larger than ${formatFileSize(rules.maxSize)}` });
    } else if (
      rules.maxFiles !== undefined &&
      alreadySelected + accepted.length >= rules.maxFiles
    ) {
      rejected.push({ file, reason: `Up to ${rules.maxFiles.toString()} files` });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}
