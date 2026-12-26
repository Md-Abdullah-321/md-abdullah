/** Default v6 landing markup, rendered from the single content source. */
import { DEFAULT_V6_HOME_CONTENT } from "./content";
import { renderV6Markup } from "./render";

export { renderV6Markup };
export const V6_MARKUP = renderV6Markup(DEFAULT_V6_HOME_CONTENT);
