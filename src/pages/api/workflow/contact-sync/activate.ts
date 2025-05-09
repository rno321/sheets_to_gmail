// src/pages/api/workflow/contact-sync/activate.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getWorkflowInstance } from '../../../../lib/workflowManager';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    try {
      const workflow = getWorkflowInstance(); // Get the singleton instance
      const result = await workflow.activate(); // Await the async call

      if (result.success) {
        // TC_API_002 (P): Verify response indicates success.
        // TC_API_003 (N): Verify behavior if workflow is already active (handled by workflow.activate())
        res.status(200).json({ message: result.message });
      } else {
        // This case might not be hit if activate() always returns success: true
        // but good for robustness if activate() could fail for other reasons.
        res.status(500).json({ message: result.message || 'Failed to activate workflow.' });
      }
    } catch (error) {
      console.error('Error activating workflow:', error);
      res.status(500).json({ message: 'Internal server error while activating workflow.' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}