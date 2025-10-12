/**
 * Utility functions for Digimon operations
 */

// Get the base path from environment or use empty string for local dev
const basePath = process.env.NODE_ENV === 'production' ? '/dIgimon-time-stranger' : '';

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
    return `${basePath}/images/digimon/${getImageUrl(name)}.png`;
};

/**
 * Gets the full image path for a skill icon
 * @param imageName - The image filename from skills.json (e.g., "fire-icon.png")
 * @returns The full path to the skill icon
 *
 * @example
 * getSkillIconPath("fire-icon.png") // returns "/images/icons/fire-icon.png"
 * getSkillIconPath("water-icon.png") // returns "/images/icons/water-icon.png"
 * getSkillIconPath("hp-damage-icon.png") // returns "/images/icons/null-icon.png" (fallback)
 */
export const getSkillIconPath = (imageName: string): string => {
    // Map missing icons to null-icon.png as fallback
    const iconMap: Record<string, string> = {
        'hp-damage-icon.png': 'null-icon.png',
        'unknown-icon.png': 'null-icon.png',
    };

    const iconFile = iconMap[imageName] || imageName;
    return `${basePath}/images/icons/${iconFile}`;
};
