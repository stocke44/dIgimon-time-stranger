/**
 * Utility functions for Digimon operations
 */

/**
 * Converts a Digimon name to a URL-safe image filename
 * @param name - The Digimon name
 * @returns The formatted image URL slug
 *
 * @example
 * getImageUrl("Agumon") // returns "agumon"
 * getImageUrl("Metal Garurumon") // returns "metal-garurumon"
 * getImageUrl("WarGreymon (X-Antibody)") // returns "wargreymon-x-antibody"
 * getImageUrl("HP +50") // returns "hp-plus50"
 */
export const getImageUrl = (name: string): string => {
    return name
        .toLowerCase()
        .replace(/\s+/g, '-')        // Spaces become -
        .replace(/[()]/g, '')        // Remove parenthesis
        .replace(/\+/g, 'plus');     // + symbols become plus
};

/**
 * Gets the full image path for a Digimon
 * @param name - The Digimon name
 * @returns The full path to the image
 */
export const getDigimonImagePath = (name: string): string => {
    return `/images/digimon/${getImageUrl(name)}.png`;
};
