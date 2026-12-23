/* Generated from isanomed-contracts by scripts/generate.mjs. Do not edit; change the schema and run `npm run generate`. */
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "AiFeedbackAction".
 */
export type AiFeedbackAction = "approved" | "edited" | "rejected";
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "AiFeedbackRequest".
 */
export type AiFeedbackRequest = {
  [k: string]: unknown | undefined;
};

/**
 * A patient's submitted intake as clinicians see it: the patient's answers, the AI extraction and summary with their traces, and clinician feedback (approve, edit, reject). See README.md in this folder.
 */
export interface IsanoMedClinicianViewOfIntakesAndAISummariesVersion1 {
  [k: string]: unknown | undefined;
}
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "AiRunTrace".
 */
export interface AiRunTrace {
  model: string;
  promptVersion: string;
  schemaVersion: string;
  configVersion: string;
  /**
   * <question graph id>@<version>.
   */
  contentVersion: string;
  requestId: string;
  /**
   * Items removed by the AI service and by the backend's source check.
   */
  rejectedItems: number;
}
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "AiFeedbackEntry".
 */
export interface AiFeedbackEntry {
  action: AiFeedbackAction;
  comment: string | null;
  /**
   * The clinician's corrected statements; set for edited only.
   */
  editedOutput: {
    /**
     * @minItems 1
     * @maxItems 20
     */
    statements:
      | [string]
      | [string, string]
      | [string, string, string]
      | [string, string, string, string]
      | [string, string, string, string, string]
      | [string, string, string, string, string, string]
      | [string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string, string, string, string, string]
      | [string, string, string, string, string, string, string, string, string, string, string, string, string, string]
      | [
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string
        ]
      | [
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string
        ]
      | [
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string
        ]
      | [
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string
        ]
      | [
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string
        ]
      | [
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string,
          string
        ];
  } | null;
  clinicianUserId: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "ExtractionRun".
 */
export interface ExtractionRun {
  runId: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  output: Result;
  trace: AiRunTrace;
  /**
   * Every clinician's feedback on this run, oldest first.
   */
  feedback: AiFeedbackEntry[];
}
/**
 * The AI service's extraction result as stored, after the backend removed items whose sources do not exist.
 */
export interface Result {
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
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ]
    | [
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        },
        {
          description: string;
          /**
           * @minItems 2
           */
          sourceIds: [string, string, ...string[]];
        }
      ];
}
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
  sourceIds: [string, ...string[]];
  /**
   * Words from the cited source that support this item. Must appear in that source.
   */
  quote: string;
}
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "SummaryRun".
 */
export interface SummaryRun {
  runId: string;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  output: Result1;
  trace: AiRunTrace;
  /**
   * Every clinician's feedback on this run, oldest first.
   */
  feedback: AiFeedbackEntry[];
}
/**
 * The AI service's summary result as stored, after the backend removed statements whose sources do not exist.
 */
export interface Result1 {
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
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        }
      ]
    | [
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
          certainty: "supported" | "uncertain";
        },
        {
          text: string;
          /**
           * @minItems 1
           */
          sourceIds: [string, ...string[]];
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
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ]
    | [
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        },
        {
          text: string;
          sourceIds: string[];
        }
      ];
  /**
   * Fixed text set by the service, never by the model
   */
  notice: string;
}
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "ClinicianIntakeListItem".
 */
export interface ClinicianIntakeListItem {
  intakeId: string;
  status: "submitted" | "emergency";
  concern: string;
  aiAssisted: boolean;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  /**
   * null for an intake that ended as an emergency.
   */
  submittedAt: string | null;
}
/**
 * A submitted or emergency intake as the clinician sees it: the patient's answers first, then labelled AI output with its trace and feedback.
 *
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "ClinicianIntake".
 */
export interface ClinicianIntake {
  intakeId: string;
  status: "submitted" | "emergency";
  concern: string;
  language: "en" | "rw";
  /**
   * All the AI service was told about the person.
   */
  profile: {
    ageBand: "0-4" | "5-17" | "18-39" | "40-64" | "65+" | "unknown";
    sex: "female" | "male" | "other" | "unknown";
  };
  /**
   * Emergency options the patient chose; empty unless status is emergency.
   */
  emergencyOptions: string[];
  graph: {
    id: string;
    version: string;
    status: "draft" | "approved" | "retired";
  };
  mode: "ai" | "fixed_form";
  /**
   * Why the intake ran as a fixed form: no_consent, not_configured, or the AI error code.
   */
  fallbackReason: string | null;
  /**
   * The patient's own answers. Always shown first.
   */
  answers: {
    /**
     * What AI statements cite.
     */
    sourceId: string;
    questionId: string;
    questionText: string;
    answerText: string;
    /**
     * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
     */
    answeredAt: string;
  }[];
  skippedQuestionIds: string[];
  ai: {
    /**
     * Fixed text marking what follows as AI-generated.
     */
    notice: string;
    /**
     * The latest successful extraction, or null.
     */
    extraction: ExtractionRun | null;
    /**
     * The latest successful summary, or null.
     */
    summary: SummaryRun | null;
    failedCalls: number;
  };
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
  submittedAt: string | null;
}
/**
 * This interface was referenced by `IsanoMedClinicianViewOfIntakesAndAISummariesVersion1`'s JSON-Schema
 * via the `definition` "AiFeedbackRecorded".
 */
export interface AiFeedbackRecorded {
  feedbackId: string;
  action: AiFeedbackAction;
  /**
   * An instant in UTC or with an offset, ISO 8601 (RFC 3339).
   */
  createdAt: string;
}
