import adminApi from "../api";

export default async function downloadWorkspaceCsv(type, filters) {
  const response = await adminApi.exportWorkspaceCsv(type, filters);
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `nexcraft-${type}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
