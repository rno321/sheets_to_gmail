// src/lib/workflowManager.ts

interface Workflow {
  activate: () => { success: boolean; message: string };
  deactivate: () => { success: boolean; message: string };
  isActive: () => boolean;
  getStatus: () => {
    status: string;
    lastSyncTimestamp?: string | null;
    contactsProcessedLastRun?: number;
    errorCount?: number;
  };
  // Add other methods as needed by the actual workflow
}

let isWorkflowActive = false;
let lastSyncTimestamp: string | null = null;
let contactsProcessedLastRun = 0;
let errorCount = 0;

const mockWorkflowInstance: Workflow = {
  activate: () => {
    if (isWorkflowActive) {
      return { success: true, message: 'Workflow is already active.' };
    }
    isWorkflowActive = true;
    // Potentially reset some stats on activation if needed
    lastSyncTimestamp = null;
    contactsProcessedLastRun = 0;
    errorCount = 0;
    console.log('Workflow activated by mockWorkflowInstance');
    return { success: true, message: 'Workflow activated successfully.' };
  },
  deactivate: () => {
    if (!isWorkflowActive) {
      return { success: true, message: 'Workflow is already inactive.' };
    }
    isWorkflowActive = false;
    console.log('Workflow deactivated by mockWorkflowInstance');
    return { success: true, message: 'Workflow deactivated successfully.' };
  },
  isActive: () => {
    return isWorkflowActive;
  },
  getStatus: () => {
    return {
      status: isWorkflowActive ? 'active' : 'inactive',
      lastSyncTimestamp,
      contactsProcessedLastRun,
      errorCount,
    };
  },
};

export const getWorkflowInstance = (): Workflow => {
  return mockWorkflowInstance;
};

// Helper to simulate a sync run for testing status endpoint
export const _simulateSyncRun = (contactsProcessed: number, errors: number, syncTime: Date) => {
  if(isWorkflowActive) {
    contactsProcessedLastRun = contactsProcessed;
    errorCount = errors;
    lastSyncTimestamp = syncTime.toISOString();
  }
};

export const _resetWorkflowState = () => {
    isWorkflowActive = false;
    lastSyncTimestamp = null;
    contactsProcessedLastRun = 0;
    errorCount = 0;
};