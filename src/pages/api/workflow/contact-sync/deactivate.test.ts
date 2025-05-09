// src/pages/api/workflow/contact-sync/deactivate.test.ts
import { createMocks, RequestMethod } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import deactivateHandler from './deactivate'; // Import the actual handler

// Define mocks for the workflow methods we expect the API handler to call
const mockDeactivateWorkflow = jest.fn();
const mockIsWorkflowActive = jest.fn(); // Still useful to simulate state

const mockWorkflowInstance = {
  deactivate: mockDeactivateWorkflow,
  isActive: mockIsWorkflowActive,
  // activate, getStatus etc. would be here if needed by this specific API endpoint
};

// Mock the workflowManager module
jest.mock('../../../../lib/workflowManager', () => ({
  getWorkflowInstance: () => mockWorkflowInstance,
}));

describe('POST /api/workflow/contact-sync/deactivate API Endpoint', () => {
  let localWorkflowActiveState: boolean; // Used to simulate the workflow's state for the mocks

  beforeEach(() => {
    // Reset all mocks and the simulated state before each test
    jest.clearAllMocks();
    localWorkflowActiveState = true; // Default to active for deactivation tests

    // Configure the mock implementations based on our local simulated state
    mockIsWorkflowActive.mockImplementation(() => localWorkflowActiveState);
    mockDeactivateWorkflow.mockImplementation(() => {
      if (!localWorkflowActiveState) {
        return { success: true, message: 'Workflow is already inactive.' };
      }
      localWorkflowActiveState = false;
      return { success: true, message: 'Workflow deactivated successfully.' };
    });
  });

  // TC_API_004 (P): Verify successful deactivation of the workflow.
  // TC_API_005 (P): Verify response indicates success.
  it('should deactivate the workflow and return 200 with a success message', async () => {
    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await deactivateHandler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Workflow deactivated successfully.' });
    expect(mockDeactivateWorkflow).toHaveBeenCalledTimes(1);
    expect(localWorkflowActiveState).toBe(false); // Check our simulation
    expect(mockIsWorkflowActive()).toBe(false); // Verify by calling the mock
  });

  // TC_API_006 (N): Verify behavior if workflow is already inactive.
  it('should return 200 with a message if the workflow is already inactive', async () => {
    localWorkflowActiveState = false; // Pre-set workflow to inactive

    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await deactivateHandler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Workflow is already inactive.' });
    expect(mockDeactivateWorkflow).toHaveBeenCalledTimes(1);
    expect(localWorkflowActiveState).toBe(false); // State should remain inactive
  });

  it('should return 405 if the request method is not POST', async () => {
    const nonPostMethods: RequestMethod[] = ['GET', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'];
    for (const method of nonPostMethods) {
      mockDeactivateWorkflow.mockClear();

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: method,
      });

      await deactivateHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      expect(res._getHeaders().allow).toEqual(expect.arrayContaining(['POST']));
      expect(res._getData()).toBe(`Method ${method} Not Allowed`);
      expect(mockDeactivateWorkflow).not.toHaveBeenCalled();
    }
  });

  it('should handle errors from workflowManager.deactivate and return 500', async () => {
    mockDeactivateWorkflow.mockImplementationOnce(() => {
      return { success: false, message: 'Simulated deactivation failure.' };
    });

    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await deactivateHandler(req, res);

    expect(res._getStatusCode()).toBe(500);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Simulated deactivation failure.' });
    expect(mockDeactivateWorkflow).toHaveBeenCalledTimes(1);
  });

  it('should handle unexpected errors during processing and return 500', async () => {
    const errorMessage = 'Unexpected critical error during deactivation!';
    mockDeactivateWorkflow.mockImplementationOnce(() => {
      throw new Error(errorMessage);
    });

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await deactivateHandler(req, res);

    expect(res._getStatusCode()).toBe(500);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Internal server error while deactivating workflow.' });
    expect(mockDeactivateWorkflow).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error deactivating workflow:', expect.any(Error));
    
    consoleErrorSpy.mockRestore();
  });
});