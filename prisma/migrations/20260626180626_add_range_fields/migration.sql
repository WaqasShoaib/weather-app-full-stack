-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_WeatherRecord" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "location" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME NOT NULL,
    "temperature" REAL NOT NULL,
    "feelsLike" REAL NOT NULL,
    "humidity" INTEGER NOT NULL,
    "windSpeed" REAL NOT NULL,
    "tempMin" REAL,
    "tempMax" REAL,
    "source" TEXT NOT NULL DEFAULT 'current',
    "description" TEXT NOT NULL,
    "iconCode" TEXT NOT NULL,
    "rawData" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_WeatherRecord" ("createdAt", "description", "endDate", "feelsLike", "humidity", "iconCode", "id", "latitude", "location", "longitude", "rawData", "startDate", "temperature", "updatedAt", "windSpeed") SELECT "createdAt", "description", "endDate", "feelsLike", "humidity", "iconCode", "id", "latitude", "location", "longitude", "rawData", "startDate", "temperature", "updatedAt", "windSpeed" FROM "WeatherRecord";
DROP TABLE "WeatherRecord";
ALTER TABLE "new_WeatherRecord" RENAME TO "WeatherRecord";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
