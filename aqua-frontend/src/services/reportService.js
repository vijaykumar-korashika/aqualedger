import axios from "axios";

const REPORT_API_URL =
  "http://127.0.0.1:8000/reports/summary/";

export const getReportsSummary = async () => {
  const response = await axios.get(REPORT_API_URL);
  return response.data;
};