import "react";

/**
 * Custom element rendered by the ElevenLabs Conversational AI widget script
 * (`@elevenlabs/convai-widget-embed`). Declared here so `<elevenlabs-convai>`
 * type-checks inside the voice-demo facade.
 */
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "elevenlabs-convai": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        "agent-id"?: string;
        variant?: "compact" | "expanded";
      };
    }
  }
}
