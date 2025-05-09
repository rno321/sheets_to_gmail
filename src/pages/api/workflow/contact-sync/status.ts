// src/pages/api/workflow/contact-sync/status.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { getWorkflowInstance } from '../../../../lib/workflowManager';
import { logger } from '../../../../lib/logger';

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
    try {
      const workflow = getWorkflowInstance();
      const workflowStatus = workflow.getStatus();
      // Map the fields from WorkflowOperationalStatus to WorkflowStatusData
      const responseData: WorkflowStatusData = {
        status: workflowStatus.status,
        lastSyncTimestamp: workflowStatus.lastSyncTimestamp,
        contactsProcessedLastRun: workflowStatus.contactsProcessed, // Map contactsProcessed to contactsProcessedLastRun
        errorCount: workflowStatus.errorsEncountered, // Map errorsEncountered to errorCount
      };
      res.status(200).json(responseData);
    } catch (error) {
      logger.error('Error fetching workflow status:', error);
      res.status(500).json({
        status: 'error',
        message: 'An unexpected error occurred while fetching workflow status.',
      });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    // Ensure the error response conforms to WorkflowStatusData
    res.status(405).json({ status: 'error', message: `Method ${req.method} Not Allowed` });
  }
}