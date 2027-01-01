'use client';

/*
 * The sample portal stores nothing: these stand in for the server in demo mode
 * and on the landing page. Real files go through lib/live.
 */

export async function uploadVaultAsset(): Promise<{ id: string }> {
  return { id: `sample-${Date.now()}` };
}

export async function downloadVaultAsset(assetId: string, fileName: string): Promise<void> {
  const text = `ClearUs Digital Infrastructure Limited\nDocument ID: ${assetId}\nFile: ${fileName}\nVerified: ${new Date().toISOString()}`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/pdf' }));
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
