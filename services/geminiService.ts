
import { GoogleGenAI, Type } from "@google/genai";
import { Trip, TripStatus, Vehicle } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// --- FLASH MODELS (Fast Tasks) ---

export const estimateTripExpenses = async (routeFrom: string, routeTo: string, cargo: string): Promise<{ estimatedCost: number; breakdown: string }> => {
  if (!apiKey) return { estimatedCost: 0, breakdown: "API Key missing" };

  try {
    const prompt = `
      Act as a logistics expert. Estimate the total cost (Fuel, Tolls, Driver Allowance) for a trucking trip.
      Route: ${routeFrom} to ${routeTo}.
      Cargo: ${cargo}.
      
      Return a JSON object with:
      - total (number, realistic estimate in USD)
      - breakdown (string, brief explanation of costs)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            total: { type: Type.NUMBER },
            breakdown: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text;
    if (!text) return { estimatedCost: 0, breakdown: "No response" };
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Estimate Error:", error);
    return { estimatedCost: 0, breakdown: "Estimation failed" };
  }
};

export const parseReceiptText = async (text: string): Promise<string> => {
  if (!apiKey) return "API Key missing";

  try {
    const prompt = `
      Analyze this unstructured text from a driver's receipt/message: "${text}"
      
      Extract:
      1. Expense Type (Fuel, Maintenance, Toll, Allowance, Other)
      2. Amount
      3. Date (if present, else today)
      4. Summary
      
      Return as a clean, single-line string summary. E.g., "Fuel: $450 on 2023-10-25".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not parse receipt.";
  } catch (error) {
    return "AI Parsing unavailable.";
  }
};

export const suggestMaintenanceAction = async (vehicleId: string, logs: string[]): Promise<string> => {
    if (!apiKey) return "AI Configuration Missing.";

    try {
        const prompt = `
        Act as a Fleet Maintenance Manager.
        Review these recent logs for Vehicle ${vehicleId}:
        ${logs.join('\n')}

        Recommend immediate actions if any, and predict potential breakdowns based on these patterns.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || "No insights available.";
    } catch (e) {
        return "Service unavailable.";
    }
}

export const generateFleetInsights = async (stats: string): Promise<string> => {
  if (!apiKey) return "AI unavailable";
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze these fleet stats and give one strategic insight or warning (max 1 sentence) focusing on profitability and maintenance: ${stats}`,
    });
    return response.text || "No insights.";
  } catch (e) {
    return "Insights unavailable.";
  }
};

export const analyzeFleetHealth = async (vehicles: Vehicle[]): Promise<string> => {
  if (!apiKey) return "AI unavailable";
  try {
    const summary = vehicles.map(v => `${v.plate}: ${v.status}, Fuel ${v.fuelLevel}%, Mileage ${v.mileage}`).join('\n');
    const prompt = `
      Act as a Fleet Operations Director. Analyze this vehicle data:
      ${summary}
      
      Provide 3 bullet points on:
      1. Fleet Utilization efficiency.
      2. Potential maintenance risks (based on mileage/status).
      3. A specific action to improve operations today.
      
      Format as Markdown.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Analysis unavailable.";
  } catch (e) {
    return "Fleet analysis service unavailable.";
  }
};

// --- PRO MODELS (Complex Reasoning) ---

export const analyzeTripRisk = async (trip: Trip, customerHistory: string): Promise<string> => {
  // Upgraded to Pro for deeper financial reasoning as requested by user
  if (!apiKey) return "AI Configuration Missing: API Key not found.";

  try {
    const prompt = `
      Act as a Chief Financial Officer (CFO) for a logistics company. 
      Perform a deep audit on the following trip request to support a Go/No-Go decision.
      
      Trip Details:
      - Customer: ${trip.customerName}
      - Route: ${trip.routeFrom} to ${trip.routeTo}
      - Cargo: ${trip.cargo}
      - Revenue: $${trip.agreedRate}
      - Est. Expenses: $${trip.estimatedExpenses}
      - Advance Required: ${trip.advanceRequired ? `Yes ($${trip.advanceAmount})` : 'No'}
      
      Customer Context:
      ${customerHistory}

      Provide a structured "Executive Briefing" in Markdown:
      1. **Profitability Analysis**: specific margin calculation and comment.
      2. **Risk Assessment**: Financial risk, Cargo risk, and Customer Credit risk.
      3. **Strategic Recommendation**: APPROVE, REJECT, or REQUEST ADVANCE.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Pro model for complex reasoning
      contents: prompt,
    });

    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating AI analysis. Please check your network or API quota.";
  }
};

export const draftInvoiceEmail = async (trip: Trip): Promise<string> => {
    if (!apiKey) return "AI Configuration Missing.";

    try {
        const prompt = `
        Draft a polite professional email to ${trip.customerName} attaching the final invoice for the trip from ${trip.routeFrom} to ${trip.routeTo}.
        Total Amount: $${trip.agreedRate}.
        Mention that the goods were delivered successfully.
        `;

         const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text || "Draft failed.";
    } catch (e) {
        return "Service unavailable.";
    }
}
