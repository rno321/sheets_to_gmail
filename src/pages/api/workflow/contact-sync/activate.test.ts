import { createMocks, RequestMethod } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';
import activateHandler from './activate'; // Import the actual handler
// Removed direct import of getWorkflowInstance from workflowManager as it's mocked

// Define mocks for the workflow methods we expect the API handler to call
const mockActivateWorkflow = jest.fn();
const mockIsWorkflowActive = jest.fn();
// Add any other methods from Workflow interface if activate.ts uses them

const mockWorkflowInstance = {
  activate: mockActivateWorkflow,
  isActive: mockIsWorkflowActive,
  // getStatus, deactivate etc. would be here if needed by this specific API endpoint
};

// Mock the workflowManager module
// This ensures that when activate.ts calls getWorkflowInstance(), it receives our mock.
jest.mock('../../../../lib/workflowManager', () => ({
  getWorkflowInstance: () => mockWorkflowInstance,
  // If activate.ts or its dependencies call other exports from workflowManager, mock them too.
  // For example, if _resetWorkflowState was used by the handler (it's not):
  // _resetWorkflowState: jest.fn(),
}));

describe('POST /api/workflow/contact-sync/activate API Endpoint', () => {
  let localWorkflowActiveState: boolean; // Used to simulate the workflow's state for the mocks

  beforeEach(() => {
    // Reset all mocks and the simulated state before each test
    jest.clearAllMocks();
    localWorkflowActiveState = false; // Default to inactive

    // Configure the mock implementations based on our local simulated state
    mockIsWorkflowActive.mockImplementation(() => localWorkflowActiveState);
    mockActivateWorkflow.mockImplementation(() => {
      if (localWorkflowActiveState) {
        return { success: true, message: 'Workflow is already active.' };
      }
      localWorkflowActiveState = true;
      return { success: true, message: 'Workflow activated successfully.' };
    });
  });

  // TC_API_001 (P): Verify successful activation of the workflow.
  // TC_API_002 (P): Verify response indicates success.
  it('should activate the workflow and return 200 with a success message', async () => {
    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await activateHandler(req, res);

    expect(res._getStatusCode()).toBe(200);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Workflow activated successfully.' });
    expect(mockActivateWorkflow).toHaveBeenCalledTimes(1);
    expect(localWorkflowActiveState).toBe(true); // Check our simulation
    expect(mockIsWorkflowActive()).toBe(true); // Verify by calling the mock
  });

  // TC_API_003 (N): Verify behavior if workflow is already active.
  it('should return 200 with a message if the workflow is already active', async () => {
    localWorkflowActiveState = true; // Pre-set workflow to active

    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await activateHandler(req, res);

    expect(res._getStatusCode()).toBe(200); // Or 409 Conflict, based on API spec for this case
    expect(JSON.parse(res._getData())).toEqual({ message: 'Workflow is already active.' });
    expect(mockActivateWorkflow).toHaveBeenCalledTimes(1);
    expect(localWorkflowActiveState).toBe(true); // State should remain active
  });

  it('should return 405 if the request method is not POST', async () => {
    const nonPostMethods: RequestMethod[] = ['GET', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'];
    for (const method of nonPostMethods) {
      // Clear mocks for each iteration to ensure clean assertion
      mockActivateWorkflow.mockClear();

      const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
        method: method,
      });

      await activateHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      expect(res._getHeaders().allow).toEqual(expect.arrayContaining(['POST']));
      expect(res._getData()).toBe(`Method ${method} Not Allowed`);
      expect(mockActivateWorkflow).not.toHaveBeenCalled();
    }
  });

  it('should handle errors from workflowManager.activate and return 500', async () => {
    mockActivateWorkflow.mockImplementationOnce(() => {
      // Simulate a failure case from the workflow's activate method
      return { success: false, message: 'Simulated activation failure.' };
    });

    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await activateHandler(req, res);

    expect(res._getStatusCode()).toBe(500);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Simulated activation failure.' });
    expect(mockActivateWorkflow).toHaveBeenCalledTimes(1);
  });

  it('should handle unexpected errors during processing and return 500', async () => {
    const errorMessage = 'Unexpected critical error!';
    mockActivateWorkflow.mockImplementationOnce(() => {
      throw new Error(errorMessage);
    });

    // Spy on console.error to ensure errors are logged by the handler
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
      method: 'POST',
    });

    await activateHandler(req, res);

    expect(res._getStatusCode()).toBe(500);
    expect(JSON.parse(res._getData())).toEqual({ message: 'Internal server error while activating workflow.' });
    expect(mockActivateWorkflow).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error activating workflow:', expect.any(Error));
    
    consoleErrorSpy.mockRestore(); // Clean up spy
  });
});