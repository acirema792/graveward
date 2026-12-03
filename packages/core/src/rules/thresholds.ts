/**
 * All numeric thresholds and constants for classification rules.
 * No inline literals in rules; all configuration here.
 * Implements Req 8.1, 8.2
 */

export const thresholds = {
  // Changeling detection
  changelingMaxDistanceShort: 1, // names of 4-5 chars
  changelingMaxDistanceLong: 2, // names ≥ 6 chars
  changelingShortNameMax: 5, // max length to use short distance rule
  changelingDownloadRatio: 0.01, // spec downloads / popular downloads
  changelingMaxAbsoluteDownloads: 100000, // absolute download threshold (changelings are obscure)

  // Dormancy and abandonment
  dormancyMonths: 24, // no release in 24+ months = DORMANT
  abandonedMonths: 36, // no release in 36+ months + archived/inactive = ABANDONED

  // Security patterns
  securityHoldingPattern: /^0\.0\.\d+-security$/,
  typosquatKeyword: 'typosquat',
};
