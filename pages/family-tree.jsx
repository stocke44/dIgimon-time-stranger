import { useState } from "react";
import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";
import parsedData from "../public/data/parsed.json";
import { getDigimonImagePath } from "../utils/digimon";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function FamilyTree() {
  const [selectedDigimon, setSelectedDigimon] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [familyTree, setFamilyTree] = useState(null);
  const [displayCount, setDisplayCount] = useState(10);

  const digimonNames = parsedData.map(d => d.name);

  // Build all possible evolution paths as flat arrays
  const buildAllPaths = (digimonName) => {
    const allPaths = [];

    // Get all complete paths (from ancestors through current to descendants)
    const findAllCompletePaths = (startName) => {
      const paths = [];

      // First, find all paths going forward from the selected digimon
      const findForwardPaths = (name, currentPath, visited = new Set()) => {
        if (visited.has(name) || currentPath.length > 15) return;

        visited.add(name);
        const digimon = parsedData.find(d => d.name === name);

        if (!digimon) {
          visited.delete(name);
          return;
        }

        const newPath = [...currentPath, {
          name: digimon.name,
          requirements: currentPath.length > 0 ? currentPath[currentPath.length - 1].nextRequirements : [],
          isSelected: name === startName,
          isForwardEvolution: true
        }];

        // If no more evolutions, this is a complete forward path
        if (!digimon.digivolutions || digimon.digivolutions.length === 0) {
          paths.push(newPath);
        } else {
          // Continue exploring forward evolutions
          digimon.digivolutions.forEach(evo => {
            const pathWithRequirements = newPath.map((step, idx) => {
              if (idx === newPath.length - 1) {
                return { ...step, nextRequirements: evo.requirements || [] };
              }
              return step;
            });
            findForwardPaths(evo.name, pathWithRequirements, new Set(visited));
          });
        }

        visited.delete(name);
      };

      // Start by finding all backward paths (de-evolutions)
      const findBackwardPaths = (name, depth = 0) => {
        if (depth > 10) return [[]];

        const backPaths = [];
        let foundAncestor = false;

        parsedData.forEach(digimon => {
          if (digimon.digivolutions) {
            const evolvesIntoTarget = digimon.digivolutions.find(evo => evo.name === name);

            if (evolvesIntoTarget) {
              foundAncestor = true;
              const ancestorPaths = findBackwardPaths(digimon.name, depth + 1);

              ancestorPaths.forEach(ancestorPath => {
                backPaths.push([
                  ...ancestorPath,
                  {
                    name: digimon.name,
                    requirements: evolvesIntoTarget.requirements || [],
                    nextRequirements: evolvesIntoTarget.requirements || [],
                    isForwardEvolution: false
                  }
                ]);
              });
            }
          }
        });

        // If no ancestors found, this is the root
        if (!foundAncestor) {
          return [[]];
        }

        return backPaths;
      };

      const backwardPaths = findBackwardPaths(startName);

      // For each backward path, explore all forward paths
      backwardPaths.forEach(backPath => {
        findForwardPaths(startName, backPath, new Set());
      });

      return paths;
    };

    return findAllCompletePaths(digimonName);
  };

  const handleSearch = (value) => {
    setSelectedDigimon(value);
    if (value.length > 0) {
      const filtered = digimonNames.filter(name =>
        name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      setFamilyTree(null);
    }
  };

  const handleSelect = (name) => {
    setSelectedDigimon(name);
    setShowSuggestions(false);
    const paths = buildAllPaths(name);
    setFamilyTree({ paths, selected: name });
    setDisplayCount(10); // Reset to 10 when selecting new digimon
  };

  const loadMore = () => {
    setDisplayCount(prev => prev + 10);
  };

  return (
    <div
      className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen bg-gray-900 text-white`}
    >
      <div className="container mx-auto p-8">
        <h1 className="text-4xl font-bold mb-4">Digimon Family Tree</h1>

        <p className="mb-8 text-gray-300">
          Select a Digimon to view its complete evolution family tree.
          <span className="text-blue-400"> Blue arrows</span> show digivolutions (forward evolutions), <span className="text-red-400">red arrows</span> show dedigivolutions (previous forms).
        </p>

        {/* Search Input */}
        <div className="mb-8 relative max-w-md">
          <label className="block mb-2 font-semibold">Select a Digimon</label>
          <input
            type="text"
            value={selectedDigimon}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => selectedDigimon && setShowSuggestions(true)}
            placeholder="Search for a Digimon..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-800 text-white"
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul className="absolute z-10 w-full bg-gray-800 border border-gray-600 rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg">
              {suggestions.map((name) => (
                <li
                  key={name}
                  onClick={() => handleSelect(name)}
                  className="px-4 py-2 text-white hover:bg-gray-700 cursor-pointer"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Evolution Paths Display */}
        {familyTree && familyTree.paths && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-6">
              Evolution Paths for {familyTree.selected} ({familyTree.paths.length} path{familyTree.paths.length !== 1 ? 's' : ''})
            </h2>

            <div className="space-y-4">
              {familyTree.paths.slice(0, displayCount).map((path, pathIndex) => (
                <div key={pathIndex} className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <div className="flex items-center justify-center gap-3 overflow-x-auto pb-2">
                    {path.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-center gap-3 flex-shrink-0">
                        {/* Digimon card */}
                        <div className={`bg-gray-700 rounded-lg p-2 border-2 shadow-lg ${
                          step.isSelected ? 'border-yellow-400' : 'border-blue-500'
                        }`}>
                          <div className="relative w-12 h-12 mb-1 mx-auto">
                            <Image
                              src={getDigimonImagePath(step.name)}
                              alt={step.name}
                              fill
                              className="object-contain"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                          <div className="text-center font-semibold text-xs whitespace-nowrap">{step.name}</div>
                          {step.isSelected && (
                            <div className="text-center text-xs text-yellow-400 mt-1">Selected</div>
                          )}
                          {step.requirements && step.requirements.length > 0 && (
                            <div className="mt-2 text-xs text-gray-400 text-center max-w-[150px]">
                              <div className="font-semibold mb-1">Requirements:</div>
                              <div className="space-y-0.5">
                                {step.requirements.map((req, idx) => (
                                  <div key={idx} className="text-[10px]">{req}</div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Arrow between digimon */}
                        {stepIndex < path.length - 1 && (
                          <div className={`text-xl ${path[stepIndex + 1].isForwardEvolution ? 'text-blue-400' : 'text-red-400'}`}>→</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {displayCount < familyTree.paths.length && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={loadMore}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  Load More ({Math.min(10, familyTree.paths.length - displayCount)} more)
                </button>
              </div>
            )}

            {familyTree.paths.length === 0 && (
              <div className="text-center text-gray-400 mt-8">
                No evolution paths found for this Digimon.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
