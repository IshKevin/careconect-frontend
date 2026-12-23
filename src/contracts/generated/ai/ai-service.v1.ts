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
  capability: "extract" | "interview" | "summary";
  requestId: string;
  /**
   * Model that produced the result, as reported by the provider (it can differ from the requested model when a provider fallback served it).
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
      | "INVALID_OUTPUT";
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
