export interface V6ActionResult {
  success: boolean;
  error?: string;
  message?: string;
}

export const V6_INITIAL_ACTION_STATE: V6ActionResult = { success: false };
