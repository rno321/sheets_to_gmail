// src/pages/api/workflow/contact-sync/status.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getWorkflowInstance } from '../../../../lib/workflowManager';

// This type should align with what getWorkflowInstance().getStatus() returns
// and also accommodate error responses from this handler.
type WorkflowStatusData = {
  status: 'active' | 'inactive' | 'error'; // Added 'error' for handler errors
  lastSyncTimestamp?: string | null;
  contactsProcessedLastRun?: number;
  errorCount?: number;
  message?: string; // For error messages
};

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<WorkflowStatusData>
) {
  if (req.method === 'GET') {
    const workflow = getWorkflowInstance();
    const currentStatus = workflow.getStatus(); // This returns { status: 'active' | 'inactive', ... }
    res.status(200).json(currentStatus as WorkflowStatusData); // Cast to include 'error' possibility, though GET won't produce it here
  } else {
    res.setHeader('Allow', ['GET']);
    // Ensure the error response conforms to WorkflowStatusData
    res.status(405).json({ status: 'error', message: `Method ${req.method} Not Allowed` });
  }
}