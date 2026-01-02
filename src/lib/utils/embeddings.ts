/**
 * Utility functions for embeddings operations
 */

export function cosineSimilarity(embedding1: number[], embedding2: number[]): number {
  if (embedding1.length !== embedding2.length) return 0;
  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;
  for (let i = 0; i < embedding1.length; i++) {
    dotProduct += embedding1[i] * embedding2[i];
    norm1 += embedding1[i] * embedding1[i];
    norm2 += embedding2[i] * embedding2[i];
  }
  const denominator = Math.sqrt(norm1) * Math.sqrt(norm2);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

export function findSimilarTexts(
  queryEmbedding: number[],
  storedTexts: Array<{ id: string; text: string; embedding: number[]; timestamp: number }>,
  topK: number = 5
): Array<{ text: string; similarity: number; id: string }> {
  const results = storedTexts.map((item) => ({
    id: item.id,
    text: item.text,
    similarity: cosineSimilarity(queryEmbedding, item.embedding),
  }));
  return results
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK)
    .filter((r) => r.similarity > 0);
}

export function generateSimilarityMatrix(embeddings: number[][]): number[][] {
  const matrix: number[][] = [];
  for (let i = 0; i < embeddings.length; i++) {
    const row: number[] = [];
    for (let j = 0; j < embeddings.length; j++) {
      row.push(cosineSimilarity(embeddings[i], embeddings[j]));
    }
    matrix.push(row);
  }
  return matrix;
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];
  
  const res = await fetch("/api/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts }),
  });

  // Check if response is ok
  if (!res.ok) {
    const errorText = await res.text();
    let errorMessage = `HTTP ${res.status}: ${res.statusText}`;
    
    // Try to parse error message from response
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error || errorMessage;
    } catch {
      // If response is not JSON, use the text or default message
      errorMessage = errorText || errorMessage;
    }
    
    throw new Error(`Failed to generate embeddings: ${errorMessage}`);
  }

  // Check content-type to ensure it's JSON
  const contentType = res.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    throw new Error(`Invalid response content-type: ${contentType || "unknown"}`);
  }

  // Read response text first to handle empty responses
  const responseText = await res.text();
  
  if (!responseText || responseText.trim().length === 0) {
    throw new Error("Empty response from embeddings API");
  }

  // Parse JSON
  let json;
  try {
    json = JSON.parse(responseText);
  } catch (error) {
    throw new Error(`Failed to parse JSON response: ${error instanceof Error ? error.message : "Unknown error"}`);
  }

  // Validate response structure
  if (!json || typeof json !== "object") {
    throw new Error("Invalid response format: expected JSON object");
  }

  if (!json.embeddings || !Array.isArray(json.embeddings)) {
    throw new Error("Invalid response format: 'embeddings' array not found");
  }

  return json.embeddings as number[][];
}

