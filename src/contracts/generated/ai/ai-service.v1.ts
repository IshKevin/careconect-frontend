/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * Names one piece of patient-provided information: 'concern' for the patient's own description, 'answer:<questionId>' for an answer, 'profile' for the age band and sex.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "SourceId".
 */
export type SourceId = string;
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "Language".
 */
export type Language = "en" | "rw";
/**
 * Language of the Isano companion capabilities. Separate from Language, which the older capabilities use.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionLanguage".
 */
export type CompanionLanguage = "en" | "rw" | "fr";
/**
 * A backend-made id the model may cite: message:<n> (1-based index into messages), reading:<type>, trend:<n>, medicine:<n>, allergy:<n>, result:<n>. The service removes cited ids that are not in the request.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionSourceId".
 */
export type CompanionSourceId = string;

/**
 * Requests from the backend to the AI service and the AI service's responses. See README.md in this folder for the endpoints and rules.
 */
export interface IsanoMedAIServiceVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * The only patient information the AI service receives. No names, identifiers, contact details or dates of birth.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "IntakeContext".
 */
export interface IntakeContext {
  language: Language;
  concern: {
    sourceId: "concern";
    text: string;
  };
  /**
   * @maxItems 50
   */
  answers: {
    sourceId: SourceId;
    questionId: string;
    questionText: string;
    /**
     * The answer as the patient saw it, e.g. 'Worse' or '7 out of 10'.
     */
    answerText: string;
  }[];
  profile: {
    ageBand: "0-4" | "5-17" | "18-39" | "40-64" | "65+" | "unknown";
    sex: "female" | "male" | "other" | "unknown";
  };
}
/**
 * Everything needed to trace a result back to the configuration that produced it (AI13).
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "Trace".
 */
export interface Trace {
  capability:
    | "extract"
    | "interview"
    | "summary"
    | "explain"
    | "documents"
    | "companion"
    | "companion_summary"
    | "insights"
    | "reading_photo";
  requestId: string;
  /**
   * Engine that produced the result, for example "isano-engine@1.0.0"; "+qwen2.5:0.5b" is added when the local language helper's wording was used.
   */
  model: string;
  /**
   * <prompt id>@<sha256 prefix of the prompt file>
   */
  promptVersion: string;
  /**
   * Version of this contract, e.g. 'ai-service.v1'
   */
  schemaVersion: string;
  /**
   * Hash of the settings that affect output (model, effort, limits)
   */
  configVersion: string;
  latencyMs: number;
  /**
   * Items the model produced that failed validation and were removed
   */
  rejectedItems: number;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "Error".
 */
export interface Error {
  error: {
    code:
      | "UNAUTHORIZED"
      | "INVALID_REQUEST"
      | "RATE_LIMITED"
      | "CAPABILITY_DISABLED"
      | "MODEL_UNAVAILABLE"
      | "MODEL_REFUSED"
      | "INVALID_OUTPUT"
      | "UNREADABLE_DOCUMENT";
    message: string;
    requestId?: string;
  };
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ExtractRequest".
 */
export interface ExtractRequest {
  context: IntakeContext;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ExtractedSymptom".
 */
export interface ExtractedSymptom {
  /**
   * A code from the symptom vocabulary, or null when none fits
   */
  code: string | null;
  label: string;
  /**
   * denied: the patient said they do NOT have it
   */
  status: "reported" | "denied" | "uncertain";
  onset?: string | null;
  severity?: "mild" | "moderate" | "severe" | null;
  /**
   * @minItems 1
   */
  sourceIds: [SourceId, ...SourceId[]];
  /**
   * Words from the cited source that support this item. Must appear in that source.
   */
  quote: string;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ExtractResponse".
 */
export interface ExtractResponse {
  result: {
    /**
     * @maxItems 30
     */
    symptoms: ExtractedSymptom[];
    /**
     * @maxItems 10
     */
    missingInformation:
      | []
      | [string]
      | [string, string]
      | [string, string, string]
      | [string, string, string, string]
      | [string, string, string, string, string]
      | [string, string, string, string, string, string]
      | [string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string, string];
    /**
     * @maxItems 10
     */
    conflicts:
      | []
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ]
      | [
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          },
          {
            description: string;
            /**
             * @minItems 2
             */
            sourceIds: [SourceId, SourceId, ...SourceId[]];
          }
        ];
  };
  trace: Trace;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "InterviewRequest".
 */
export interface InterviewRequest {
  context: IntakeContext;
  graph: {
    id: string;
    version: string;
  };
  /**
   * Optional questions from the approved graph that apply and are still unanswered, in graph order. The AI may only choose from these.
   *
   * @minItems 1
   * @maxItems 30
   */
  candidates: [
    {
      questionId: string;
      text: string;
    },
    ...{
      questionId: string;
      text: string;
    }[]
  ];
  maxQuestions: number;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "InterviewResponse".
 */
export interface InterviewResponse {
  result: {
    /**
     * Chosen candidates, most useful first. Every id is one of the request's candidates; no duplicates; at most maxQuestions.
     *
     * @maxItems 5
     */
    questionIds:
      | []
      | [string]
      | [string, string]
      | [string, string, string]
      | [string, string, string, string]
      | [string, string, string, string, string];
    /**
     * True when none of the candidates would add useful information
     */
    done: boolean;
  };
  trace: Trace;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "SummaryRequest".
 */
export interface SummaryRequest {
  context: IntakeContext;
  /**
   * The validated extraction result for the same context, if one exists
   */
  extraction?: {} | null;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "SummaryResponse".
 */
export interface SummaryResponse {
  result: {
    /**
     * @maxItems 20
     */
    statements:
      | []
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ]
      | [
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          },
          {
            text: string;
            /**
             * @minItems 1
             */
            sourceIds: [SourceId, ...SourceId[]];
            certainty: "supported" | "uncertain";
          }
        ];
    /**
     * @maxItems 10
     */
    uncertainties:
      | []
      | [
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ]
      | [
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          },
          {
            text: string;
            sourceIds: SourceId[];
          }
        ];
    /**
     * Fixed text set by the service, never by the model
     */
    notice: string;
  };
  trace: Trace;
}
/**
 * AI08: one approved health information text to explain in plainer words, using only that text.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ExplainRequest".
 */
export interface ExplainRequest {
  source: {
    id: string;
    version: string;
    title: string;
    /**
     * @minItems 1
     * @maxItems 40
     */
    paragraphs: [string, ...string[]];
  };
  language: Language;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ExplainResponse".
 */
export interface ExplainResponse {
  result: {
    /**
     * @minItems 1
     * @maxItems 40
     */
    sentences: [
      {
        text: string;
        /**
         * Word for word from the source; checked by the service and again by the backend
         */
        sourceQuote: string;
      },
      ...{
        text: string;
        /**
         * Word for word from the source; checked by the service and again by the backend
         */
        sourceQuote: string;
      }[]
    ];
    /**
     * Fixed AI-generated label set by the service, never by the model
     */
    notice: string;
  };
  trace: Trace;
}
/**
 * AI11: one patient document (already checked for malware by the backend) and the kinds of information the clinical list allows to be extracted from it. A PDF must have a text layer; an image is read as page 1.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "DocumentExtractRequest".
 */
export interface DocumentExtractRequest {
  document: {
    id: string;
    contentType: "application/pdf" | "image/jpeg" | "image/png";
    /**
     * The file, base64 encoded (about 10 MB at most).
     */
    data: string;
  };
  /**
   * @minItems 1
   * @maxItems 20
   */
  extractable:
    | [
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ]
    | [
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        },
        {
          kind: string;
          description: string;
        }
      ];
  list: {
    id: string;
    version: string;
  };
  language: Language;
}
/**
 * AI11: candidate items, each with the page and an exact quote. They are suggestions: the backend stores them as unverified until a person reviews each one.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "DocumentExtractResponse".
 */
export interface DocumentExtractResponse {
  result: {
    /**
     * @maxItems 50
     */
    items: {
      kind: string;
      text: string;
      detail?: string | null;
      page: number;
      sourceQuote: string;
      /**
       * True when the quote was found on that page of the PDF's text layer. Always false for images.
       */
      quoteChecked: boolean;
    }[];
    pages: number;
    textLayer: boolean;
    notice: string;
  };
  trace: Trace;
}
/**
 * What the backend shares about the patient with the Isano companion. No names, identifiers or contact details. Ids are unique.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionContext".
 */
export interface CompanionContext {
  ageBand: string;
  sex: string | null;
  /**
   * @maxItems 20
   */
  readings:
    | []
    | [
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ]
    | [
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        },
        {
          id: string;
          label: string;
          summary: string;
        }
      ];
  /**
   * @maxItems 10
   */
  trends:
    | []
    | [
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ];
  /**
   * The patient's own active medicines, for context only. The service refuses any AI text that names them.
   *
   * @maxItems 20
   */
  medicines:
    | []
    | [
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ];
  /**
   * @maxItems 20
   */
  allergies:
    | []
    | [
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ];
  /**
   * @maxItems 10
   */
  results:
    | []
    | [
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ]
    | [
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        },
        {
          id: string;
          text: string;
        }
      ];
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionMessage".
 */
export interface CompanionMessage {
  role: "patient" | "isano";
  text: string;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionSymptom".
 */
export interface CompanionSymptom {
  /**
   * The patient's own words, or close
   */
  label: string;
  /**
   * Patient messages only
   *
   * @minItems 1
   * @maxItems 40
   */
  sourceIds: [string, ...string[]];
}
/**
 * Isano companion: one reply in a patient's AI session (POST /v1/companion/reply).
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionReplyRequest".
 */
export interface CompanionReplyRequest {
  language: CompanionLanguage;
  /**
   * The session so far; the last message is the patient's.
   *
   * @minItems 1
   * @maxItems 40
   */
  messages: [CompanionMessage, ...CompanionMessage[]];
  context: CompanionContext;
  /**
   * @maxItems 30
   */
  questions: {
    id: string;
    text: string;
    type: "single" | "multi" | "number" | "text" | "scale";
  }[];
  /**
   * @maxItems 60
   */
  askedQuestionIds: string[];
  /**
   * The companion rules content the session follows
   */
  content: {
    id: string;
    version: string;
  };
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionReplyResponse".
 */
export interface CompanionReplyResponse {
  result: {
    /**
     * Never names, suggests or doses a medicine, never diagnoses; otherwise the service answers INVALID_OUTPUT
     */
    reply: string;
    /**
     * One of questions[].id not in askedQuestionIds, or null
     */
    questionId: string | null;
    /**
     * @maxItems 4
     */
    suggestions:
      | []
      | ["add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session"]
      | [
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session",
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session"
        ]
      | [
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session",
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session",
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session"
        ]
      | [
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session",
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session",
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session",
          "add_reading" | "view_readings" | "book_doctor" | "request_treatment" | "sos" | "end_session"
        ];
    /**
     * @maxItems 10
     */
    sources:
      | []
      | [
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ]
      | [
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          },
          {
            id: CompanionSourceId;
          }
        ];
    /**
     * The backend may only add caution from it
     */
    possibleDanger: boolean;
    /**
     * @maxItems 10
     */
    symptoms:
      | []
      | [CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ];
    /**
     * Fixed text set by the service, never by the model
     */
    notice: string;
    /**
     * Optional. The reference passages a health answer rests on; absent or empty for every other reply. Added 2026-12-28 (backward compatible).
     *
     * @maxItems 5
     */
    references?:
      | []
      | [CompanionReference]
      | [CompanionReference, CompanionReference]
      | [CompanionReference, CompanionReference, CompanionReference]
      | [CompanionReference, CompanionReference, CompanionReference, CompanionReference]
      | [CompanionReference, CompanionReference, CompanionReference, CompanionReference, CompanionReference];
  };
  trace: Trace;
}
/**
 * A cited passage of Isano's reference library (WHO fact sheets, Rwanda MoH/RBC pages). Rebuilt by the service from the library, never written by the model.
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionReference".
 */
export interface CompanionReference {
  /**
   * Passage id: <source id>#<passage number>
   */
  id: string;
  sourceId: string;
  title: string;
  publisher: string;
  url: string;
  /**
   * Section of the page the passage comes from (may be empty)
   */
  heading: string;
  /**
   * The passage, word for word
   */
  quote: string;
  /**
   * The page's own date (YYYY-MM-DD) when it shows one
   */
  publishedOn: string | null;
  /**
   * When the page was fetched (ISO 8601)
   */
  fetchedAt: string;
  licence: string;
  /**
   * Attribution text exactly as the licence requires
   */
  attribution: string;
  /**
   * pending: IsanoMed has not yet recorded the publisher's permission (refused in production unless allowed); granted: recorded
   */
  permission: "pending" | "granted";
}
/**
 * Isano companion: summary of one session (POST /v1/companion/summary).
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionSummaryRequest".
 */
export interface CompanionSummaryRequest {
  language: CompanionLanguage;
  /**
   * @minItems 1
   * @maxItems 40
   */
  messages: [CompanionMessage, ...CompanionMessage[]];
  context: CompanionContext;
  content: {
    id: string;
    version: string;
  };
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "CompanionSummaryResponse".
 */
export interface CompanionSummaryResponse {
  result: {
    text: string;
    /**
     * @maxItems 10
     */
    symptoms:
      | []
      | [CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom, CompanionSymptom]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ]
      | [
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom,
          CompanionSymptom
        ];
    /**
     * @maxItems 5
     */
    nextSteps:
      | []
      | [string]
      | [string, string]
      | [string, string, string]
      | [string, string, string, string]
      | [string, string, string, string, string];
    /**
     * Fixed text set by the service, never by the model
     */
    notice: string;
  };
  trace: Trace;
}
/**
 * Plain-word insights about the patient's own readings (POST /v1/insights).
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "InsightsRequest".
 */
export interface InsightsRequest {
  language: CompanionLanguage;
  /**
   * Facts the backend computed; ids are unique
   *
   * @minItems 1
   * @maxItems 20
   */
  facts:
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ]
    | [
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        },
        {
          id: string;
          kind: string;
          level: "info" | "watch";
          text: string;
        }
      ];
  content: {
    id: string;
    version: string;
  };
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "InsightsResponse".
 */
export interface InsightsResponse {
  result: {
    /**
     * At most one per fact; every number comes from that fact's text
     *
     * @minItems 1
     * @maxItems 20
     */
    insights:
      | [
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ]
      | [
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          },
          {
            factId: string;
            title: string;
            text: string;
          }
        ];
    /**
     * Fixed text set by the service, never by the model
     */
    notice: string;
  };
  trace: Trace;
}
/**
 * A reading suggested from a photo of a home measuring device's screen (POST /v1/readings/photo).
 *
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ReadingPhotoRequest".
 */
export interface ReadingPhotoRequest {
  image: {
    id: string;
    contentType: "image/jpeg" | "image/png";
    /**
     * The photo, base64 encoded
     */
    data: string;
  };
  /**
   * Types are unique
   *
   * @minItems 1
   * @maxItems 20
   */
  deviceTypes:
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ]
    | [
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        },
        {
          type: string;
          label: string;
          device: string;
          /**
           * @minItems 1
           * @maxItems 4
           */
          units: [string] | [string, string] | [string, string, string] | [string, string, string, string];
          twoValues: boolean;
        }
      ];
  content: {
    id: string;
    version: string;
  };
  language: CompanionLanguage;
}
/**
 * This interface was referenced by `IsanoMedAIServiceVersion1`'s JSON-Schema
 * via the `definition` "ReadingPhotoResponse".
 */
export interface ReadingPhotoResponse {
  result: {
    isDevice: boolean;
    /**
     * null when isDevice is false or the reading did not fit deviceTypes
     */
    reading: null | {
      type: string;
      value: number;
      /**
       * Set exactly when the type has twoValues
       */
      value2: number | null;
      /**
       * One of that type's units
       */
      unit: string;
      /**
       * ISO 8601 when the screen shows date and time
       */
      takenAt: string | null;
      confidence: "high" | "medium" | "low";
    };
    note: string;
  };
  trace: Trace;
}
