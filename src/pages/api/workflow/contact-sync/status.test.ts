// src/pages/api/workflow/contact-sync/status.test.ts
import { createMocks, RequestMethod } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import statusHandler from './status';
import { getWorkflowInstance, _simulateSyncRun, _resetWorkflowState } from '../../../../lib/workflowManager';

type WorkflowStatusData = {
  status: 'active' | 'inactive' | 'error';
  lastSyncTimestamp?: string | null;
  contactsProcessedLastRun?: number;
  errorCount?: number;
  message?: string;
};

describe('/api/workflow/contact-sync/status API Endpoint', () => {
  beforeEach(() => {
    _resetWorkflowState(); // Ensure a clean state before each test
  });

  test('TC_API_007: should return status active when workflow is active', async () => {
    const workflow = getWorkflowInstance();
    workflow.activate(); // Activate the workflow

    const syncTime = new Date('2023-10-26T10:00:00.000Z');
    _simulateSyncRun(10, 2, syncTime); // Simulate a sync run

    const { req, res } = createMocks<NextApiRequest, NextApiResponse<WorkflowStatusData>>({
      method: 'GET' as RequestMethod,
    });

    await statusHandler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const responseBody = res._getJSONData();
    expect(responseBody.status).toBe('active');
    expect(responseBody.lastSyncTimestamp).toBe(syncTime.toISOString());
    expect(responseBody.contactsProcessedLastRun).toBe(10);
    expect(responseBody.errorCount).toBe(2);
  });

  test('TC_API_008: should return status inactive when workflow is inactive', async () => {
    const workflow = getWorkflowInstance();
    // Workflow is inactive by default after _resetWorkflowState()
    // workflow.deactivate(); // Ensure workflow is inactive (already done by reset)

    const { req, res } = createMocks<NextApiRequest, NextApiResponse<WorkflowStatusData>>({
      method: 'GET' as RequestMethod,
    });

    await statusHandler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const responseBody = res._getJSONData();
    expect(responseBody.status).toBe('inactive');
    // For an inactive workflow that hasn't run, these might be null/0
    expect(responseBody.lastSyncTimestamp).toBeNull();
    expect(responseBody.contactsProcessedLastRun).toBe(0);
    expect(responseBody.errorCount).toBe(0);
  });

  test('TC_API_009: response contains expected fields (active workflow)', async () => {
    const workflow = getWorkflowInstance();
    workflow.activate();
    const syncTime = new Date('2023-11-15T12:30:00.000Z');
    _simulateSyncRun(5, 1, syncTime);

    const { req, res } = createMocks<NextApiRequest, NextApiResponse<WorkflowStatusData>>({
      method: 'GET' as RequestMethod,
    });

    await statusHandler(req, res);

    expect(res._getStatusCode()).toBe(200);
    const responseBody = res._getJSONData();
    expect(responseBody).toHaveProperty('status');
    expect(responseBody).toHaveProperty('lastSyncTimestamp');
    expect(responseBody).toHaveProperty('contactsProcessedLastRun');
    expect(responseBody).toHaveProperty('errorCount');

    expect(responseBody.status).toBe('active');
    expect(responseBody.lastSyncTimestamp).toBe(syncTime.toISOString());
    expect(responseBody.contactsProcessedLastRun).toBe(5);
    expect(responseBody.errorCount).toBe(1);
  });

  test('TC_API_009: response contains expected fields (inactive workflow)', async () => {
    // Workflow is inactive by default after _resetWorkflowState()
    const { req, res } = createMocks<NextApiRequest, NextApiResponse<WorkflowStatusData>>({
        method: 'GET' as RequestMethod,
      });
  
      await statusHandler(req, res);
  
      expect(res._getStatusCode()).toBe(200);
      const responseBody = res._getJSONData();
      expect(responseBody).toHaveProperty('status');
      expect(responseBody).toHaveProperty('lastSyncTimestamp');
      expect(responseBody).toHaveProperty('contactsProcessedLastRun');
      expect(responseBody).toHaveProperty('errorCount');

      expect(responseBody.status).toBe('inactive');
      expect(responseBody.lastSyncTimestamp).toBeNull();
      expect(responseBody.contactsProcessedLastRun).toBe(0);
      expect(responseBody.errorCount).toBe(0);
  });


  test('should return 405 if method is not GET', async () => {
    const { req, res } = createMocks<NextApiRequest, NextApiResponse<WorkflowStatusData>>({
      method: 'POST' as RequestMethod, // Any method other than GET
    });

    await statusHandler(req, res);

    expect(res._getStatusCode()).toBe(405);
    expect(res._getJSONData().message).toBe('Method POST Not Allowed');
    expect(res._getJSONData().status).toBe('error');
  });
});