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

export default function Home() {
  const [startDigimon, setStartDigimon] = useState("");
  const [endDigimon, setEndDigimon] = useState("");
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);
  const [showStartSuggestions, setShowStartSuggestions] = useState(false);
  const [showEndSuggestions, setShowEndSuggestions] = useState(false);
  const [paths, setPaths] = useState([]);
  const [includeDeDigivolution, setIncludeDeDigivolution] = useState(false);

  const digimonNames = parsedData.map(d => d.name);

  // Find all paths from start to end
  const findAllPaths = (start, end, includeDeDigi = false) => {
    const allPaths = [];
    const visited = new Set();

    const dfs = (currentName, target, currentPath) => {
      console.log(currentName,target,currentPath)
      if (currentName === target) {
        allPaths.push([...currentPath]);
        return;
      }

      if (visited.has(currentName)) {
        return;
      }

      visited.add(currentName);

      const digimon = parsedData.find(d => d.name === currentName);
      // Forward digivolutions
      if (digimon && digimon.digivolutions) {
        for (const evolution of digimon.digivolutions) {
          dfs(evolution.name, target, [...currentPath, {
            name: evolution.name,
            requirements: evolution.requirements,
            type: 'digivolve'
          }]);
        }
      }

      // De-digivolutions (if enabled)
      if (includeDeDigi && digimon && digimon['de-digivolutions']) {
        for (const deDigi of digimon['de-digivolutions']) {
          dfs(deDigi.name, target, [...currentPath, {
            name: deDigi.name,
            requirements: deDigi.requirements || [],
            type: 'de-digivolve'
          }]);
        }
      }

      visited.delete(currentName);
    };

    dfs(start, end, [{ name: start, requirements: [], type: 'start' }]);
    return allPaths;
  };

  const handleStartSearch = (value) => {
    setStartDigimon(value);
    if (value.length > 0) {
      const filtered = digimonNames.filter(name =>
        name.toLowerCase().includes(value.toLowerCase())
      );
      setStartSuggestions(filtered);
      setShowStartSuggestions(true);
    } else {
      setShowStartSuggestions(false);
    }
  };

  const handleEndSearch = (value) => {
    setEndDigimon(value);
    if (value.length > 0) {
      const filtered = digimonNames.filter(name =>
        name.toLowerCase().includes(value.toLowerCase())
      );
      setEndSuggestions(filtered);
      setShowEndSuggestions(true);
    } else {
      setShowEndSuggestions(false);
    }
  };

  const handleStartSelect = (name) => {
    setStartDigimon(name);
    setShowStartSuggestions(false);
    if (endDigimon) {
      const foundPaths = findAllPaths(name, endDigimon, includeDeDigivolution);
      setPaths(foundPaths);
    }
  };

  const handleEndSelect = (name) => {
    setEndDigimon(name);
    setShowEndSuggestions(false);
    if (startDigimon) {
      const foundPaths = findAllPaths(startDigimon, name, includeDeDigivolution);
      setPaths(foundPaths);
    }
  };

  const handleDeDigivolutionToggle = (checked) => {
    setIncludeDeDigivolution(checked);
    if (startDigimon && endDigimon) {
      const foundPaths = findAllPaths(startDigimon, endDigimon, checked);
      setPaths(foundPaths);
    }
  };

  return (
    <div
      className={`${geistSans.className} ${geistMono.className} font-sans min-h-screen container mx-auto p-8`}
    >
      <h1 className="text-3xl font-bold mb-4">Find your Digimon Path</h1>

      <p className="mb-8"> I built this tool to help find all the paths you could take from one digimon to get to another. Trying to fill out my entire digivice and looking through all my digimon and digivolution paths by hands is a heach ache this tool is mean to help with that.</p>

      <div className="mb-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeDeDigivolution}
            onChange={(e) => handleDeDigivolutionToggle(e.target.checked)}
            className="w-4 h-4 cursor-pointer"
          />
          <span className="text-sm">Include paths with de-digivolutions (evolving backwards first)</span>
        </label>
      </div>

      <div className="flex gap-6 mb-8">
        {/* Start Digimon Search */}
        <div className="flex-1 relative">
          <label className="block mb-2 font-semibold">Start Digimon</label>
          <input
            type="text"
            value={startDigimon}
            onChange={(e) => handleStartSearch(e.target.value)}
            onFocus={() => startDigimon && setShowStartSuggestions(true)}
            placeholder="Search for starting Digimon..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {showStartSuggestions && startSuggestions.length > 0 && (
            <ul className="absolute z-10 w-full bg-black border border-gray-300 rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg">
              {startSuggestions.map((name) => (
                <li
                  key={name}
                  onClick={() => handleStartSelect(name)}
                  className="px-4 py-2 text-white hover:bg-gray-800 cursor-pointer"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* End Digimon Search */}
        <div className="flex-1 relative">
          <label className="block mb-2 font-semibold">End Digimon</label>
          <input
            type="text"
            value={endDigimon}
            onChange={(e) => handleEndSearch(e.target.value)}
            onFocus={() => endDigimon && setShowEndSuggestions(true)}
            placeholder="Search for target Digimon..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {showEndSuggestions && endSuggestions.length > 0 && (
            <ul className="absolute z-10 w-full bg-black border border-gray-300 rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg">
              {endSuggestions.map((name) => (
                <li
                  key={name}
                  onClick={() => handleEndSelect(name)}
                  className="px-4 py-2 text-white hover:bg-gray-800 cursor-pointer"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Display Paths */}
      {paths.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">
            Found {paths.length} path{paths.length !== 1 ? 's' : ''} from {startDigimon} to {endDigimon}
          </h2>
          <div className="space-y-6">
            {paths.map((path, pathIndex) => (
              <div key={pathIndex} className="border border-gray-300 rounded-lg p-4 bg-gray-900">
                <h3 className="font-semibold mb-3 text-lg">Path {pathIndex + 1} ({path.length - 1} evolution{path.length - 1 !== 1 ? 's' : ''})</h3>
                <div className="flex flex-col gap-3">
                  {path.map((step, stepIndex) => (
                    <div key={stepIndex}>
                      <div className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div className="relative w-12 h-12 flex-shrink-0">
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
                          <div className="flex items-center gap-2 mt-1">
                            <span className="font-semibold text-blue-400 text-sm">{step.name}</span>
                            {step.type === 'de-digivolve' && (
                              <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">De-Digivolve</span>
                            )}
                          </div>
                        </div>
                      </div>
                      {step.requirements && step.requirements.length > 0 && (
                        <div className="ml-4 mt-1 text-sm text-gray-400">
                          <span className="font-semibold">Requirements:</span>
                          <ul className="list-disc ml-5">
                            {step.requirements.map((req, reqIndex) => (
                              <li key={reqIndex}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {stepIndex < path.length - 1 && (
                        <div className="ml-2 text-gray-500">
                          {path[stepIndex + 1].type === 'de-digivolve' ? '↑ (De-Digivolve)' : '↓'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {startDigimon && endDigimon && paths.length === 0 && (
        <div className="mt-8 p-4 border border-red-300 rounded-lg bg-red-900 text-red-200">
          No digivolution path found from {startDigimon} to {endDigimon}.
        </div>
      )}

    </div>
  );
}
