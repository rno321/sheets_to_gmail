// src/pages/api/workflow/contact-sync/deactivate.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getWorkflowInstance } from '../../../../lib/workflowManager';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    try {
      const workflow = getWorkflowInstance(); // Get the singleton instance
      const result = await workflow.deactivate(); // Await the async call

      if (result.success) {
        // TC_API_005 (P): Verify response indicates success.
        // TC_API_006 (N): Verify behavior if workflow is already inactive (handled by workflow.deactivate())
        res.status(200).json({ message: result.message });
      } else {
        // This case might not be hit if deactivate() always returns success: true
        // but good for robustness if deactivate() could fail for other reasons.
        res.status(500).json({ message: result.message || 'Failed to deactivate workflow.' });
      }
    } catch (error) {
      console.error('Error deactivating workflow:', error);
      res.status(500).json({ message: 'Internal server error while deactivating workflow.' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}