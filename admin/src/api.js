import apiClient from "./lib/apiClient";

function errorMessage(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    fallback
  );
}

async function request(promise, fallback) {
  try {
    const response = await promise;
    return response.data;
  } catch (error) {
    const normalized = new AdminApiError(errorMessage(error, fallback), error.response?.status, error);
    normalized.code = error.response?.data?.code || error.code;
    throw normalized;
  }
}

export class AdminApiError extends Error {
  constructor(message, status, cause) {
    super(message, { cause });
    this.name = "AdminApiError";
    this.status = status;
    this.retryable = !status || status >= 500;
  }
}

// Drops empty query values so URLs stay clean.
function query(params = {}) {
  const clean = {};

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      clean[key] = value;
    }
  }

  return clean;
}

// Some existing screens sort and export locally. Fetch all server pages for those screens.
export async function allPages(load) {
  const result = await load({ page: 1, limit: 100 });
  for (let page = 2; page <= result.pages; page++) {
    const next = await load({ page, limit: 100 });
    result.data.push(...next.data);
  }
  return result;
}

export const adminApi = {
  generateBrief: inputs => request(apiClient.post("/api/admin/dashboard/brief", inputs, { timeout: 50000 }),
    "Unable to generate a brief. Please try again."),
  subscribers: (params) =>
    request(apiClient.get("/api/newsletter/subscribers", { params: query(params) }), "Unable to load subscribers."),
  createService: (payload) =>
    request(apiClient.post("/api/services", payload), "Unable to create service."),
  updateService: (id, payload) =>
    request(apiClient.patch("/api/services/" + id, payload), "Unable to update service."),
  publishService: (id, isActive) =>
    request(apiClient.patch("/api/services/" + id + "/publish", { isActive }), "Unable to change visibility."),
  deactivateService: (id) =>
    request(apiClient.delete("/api/services/" + id), "Unable to deactivate service."),
  deletePortfolio: (id) =>
    request(apiClient.delete("/api/portfolio/" + id), "Unable to delete project."),
  login: (credentials) =>
    request(
      apiClient.post("/api/admin/auth/login", credentials),
      "Unable to sign in.",
    ),

  forgotPasswordRequest: (payload) =>
    request(
      apiClient.post("/api/admin/auth/forgot-password/request", payload),
      "Unable to send reset code.",
    ),

  forgotPasswordReset: (payload) =>
    request(
      apiClient.post("/api/admin/auth/forgot-password/reset", payload),
      "Unable to reset password.",
    ),

  validateInvitation: (payload) =>
    request(apiClient.post("/api/admin/auth/invitation/validate", payload), "Unable to validate the invitation token."),

  sendSignupOtp: (payload) =>
    request(
      apiClient.post("/api/admin/auth/signup-otp", payload),
      "Unable to send the verification code.",
    ),

  register: (payload) =>
    request(
      apiClient.post("/api/admin/auth/register", payload),
      "Unable to create the account.",
    ),

  me: () =>
    request(apiClient.get("/api/admin/auth/me"), "Unable to load the admin profile."),

  logout: () =>
    request(apiClient.post("/api/admin/auth/logout"), "Unable to sign out."),

  accounts: () =>
    request(apiClient.get("/api/admin/accounts"), "Unable to load admin accounts."),

  updateAccount: (id, payload) =>
    request(
      apiClient.patch(`/api/admin/accounts/${id}`, payload),
      "Unable to update the admin account.",
    ),

  invitations: () =>
    request(apiClient.get("/api/admin/invitations"), "Unable to load admin invitations."),

  createInvitation: (payload) =>
    request(apiClient.post("/api/admin/invitations", payload), "Unable to create the invitation."),

  resendInvitation: (id) =>
    request(apiClient.post(`/api/admin/invitations/${id}/resend`), "Unable to resend the invitation."),

  revokeInvitation: (id) =>
    request(apiClient.delete(`/api/admin/invitations/${id}`), "Unable to revoke the invitation."),

  revokeAccount: (id) =>
    request(apiClient.delete(`/api/admin/accounts/${id}`), "Unable to revoke the admin account."),

  stats: () =>
    request(
      apiClient.get("/api/admin/dashboard/stats"),
      "Unable to load dashboard stats.",
    ),

  // Persistent workspace records -----------------------------------------
  clients: (params) => request(apiClient.get("/api/admin/workspace/clients", { params: query(params) }), "Unable to load clients."),
  client: (id) => request(apiClient.get(`/api/admin/workspace/clients/${id}`), "Unable to load this client."),
  createClient: (payload) => request(apiClient.post("/api/admin/workspace/clients", payload), "Unable to create client."),
  updateClient: (id, payload) => request(apiClient.patch(`/api/admin/workspace/clients/${id}`, payload), "Unable to update client."),
  deleteClient: (id) => request(apiClient.delete(`/api/admin/workspace/clients/${id}`), "Unable to delete client."),
  invitePortal: (id, client) => request(apiClient.post(
    "/api/admin/workspace/projects/" + encodeURIComponent(id) + "/portal",
    { clientId: client._id, email: client.email },
  ), "Unable to send portal code."),
  revokePortal: id => request(apiClient.delete(
    "/api/admin/workspace/projects/" + encodeURIComponent(id) + "/portal",
  ), "Unable to revoke access."),
  projects: (params) => request(apiClient.get("/api/admin/workspace/projects", { params: query(params) }), "Unable to load projects."),
  project: (id) => request(apiClient.get(`/api/admin/workspace/projects/${id}`), "Unable to load this project."),
  createProject: (payload) => request(apiClient.post("/api/admin/workspace/projects", payload), "Unable to create project."),
  updateProject: (id, payload) => request(apiClient.patch(`/api/admin/workspace/projects/${id}`, payload), "Unable to update project."),
  archiveProject: (id) => request(apiClient.delete(`/api/admin/workspace/projects/${id}`), "Unable to archive project."),
  team: (params) => request(apiClient.get("/api/admin/workspace/team", { params: query(params) }), "Unable to load team."),
  teamMember: (id) => request(apiClient.get(`/api/admin/workspace/team/${id}`), "Unable to load this team member."),
  createTeamMember: (payload) => request(apiClient.post("/api/admin/workspace/team", payload), "Unable to create team member."),
  updateTeamMember: (id, payload) => request(apiClient.patch(`/api/admin/workspace/team/${id}`, payload), "Unable to update team member."),
  deleteTeamMember: (id) => request(apiClient.delete(`/api/admin/workspace/team/${id}`), "Unable to delete team member."),
  activity: (params) => request(apiClient.get("/api/admin/workspace/activity", { params: query(params) }), "Unable to load admin activity."),
  convertWonEnquiryToClient: (enquiryId, payload = {}) => request(apiClient.post(`/api/admin/workspace/enquiries/${enquiryId}/convert-client`, payload), "Unable to convert enquiry to client."),
  exportWorkspaceCsv: async (type, params) => {
    try {
      return await apiClient.get(`/api/admin/workspace/${type}/export.csv`, { params: query(params), responseType: "blob" });
    } catch (error) {
      let message = errorMessage(error, "Unable to export records.");
      if (error.response?.data instanceof Blob) {
        try {
          const payload = JSON.parse(await error.response.data.text());
          message = payload.message || payload.error || message;
        } catch {
          // Keep Axios's fallback when the error response is not JSON.
        }
      }
      throw new AdminApiError(message, error.response?.status, error);
    }
  },

  // Enquiries -------------------------------------------------------------
  enquiries: (params) =>
    request(
      apiClient.get("/api/enquiries", { params: query(params) }),
      "Unable to load enquiries.",
    ),

  enquiry: (id) =>
    request(
      apiClient.get(`/api/enquiries/${id}`),
      "Unable to load this enquiry.",
    ),

  updateEnquiry: (id, payload) =>
    request(apiClient.patch("/api/enquiries/" + id, payload), "Unable to save enquiry details."),

  updateEnquiryStatus: (id, status) =>
    request(
      apiClient.patch(`/api/enquiries/${id}/status`, { status }),
      "Unable to update the enquiry status.",
    ),

  addEnquiryNotes: (id, notes) =>
    request(
      apiClient.patch(`/api/enquiries/${id}/notes`, { notes }),
      "Unable to save the enquiry notes.",
    ),

  // Contacts --------------------------------------------------------------
  contacts: (params) =>
    request(
      apiClient.get("/api/contact", { params: query(params) }),
      "Unable to load contact messages.",
    ),

  updateContactStatus: (id, status) =>
    request(
      apiClient.patch(`/api/contact/${id}/status`, { status }),
      "Unable to update the contact status.",
    ),

  insights: (params) =>
    request(apiClient.get("/api/insights/admin/list", { params: query(params) }), "Unable to load insights."),
  createInsight: (payload) =>
    request(apiClient.post("/api/insights", payload), "Unable to create draft."),
  updateInsight: (id, payload) =>
    request(apiClient.patch("/api/insights/" + id, payload), "Unable to save article."),
  publishInsight: (id, isPublished) =>
    request(apiClient.patch("/api/insights/" + id + "/publish", { isPublished }), "Unable to change publication status."),
  deleteInsight: (id) =>
    request(apiClient.delete("/api/insights/" + id), "Unable to delete article."),
  uploadInsightImage: (image) => {
    const form = new FormData();
    form.append("image", image);
    return request(apiClient.post("/api/insights/images", form, {
      headers: { "Content-Type": "multipart/form-data" },
    }), "Unable to upload image.");
  },

  // Portfolio -------------------------------------------------------------
  portfolio: (params) =>
    request(
      apiClient.get("/api/admin/portfolio", { params: query(params) }),
      "Unable to load portfolio projects.",
    ),

  createPortfolio: (payload) =>
    request(apiClient.post("/api/portfolio", payload), "Unable to create the project."),

  updatePortfolio: (id, payload) =>
    request(
      apiClient.patch(`/api/portfolio/${id}`, payload),
      "Unable to update the project.",
    ),

  togglePortfolioPublish: (id) =>
    request(
      apiClient.patch(`/api/portfolio/${id}/publish`),
      "Unable to change the publish state.",
    ),

  // Testimonials ----------------------------------------------------------
  testimonials: (params) =>
    request(
      apiClient.get("/api/admin/testimonials", { params: query(params) }),
      "Unable to load testimonials.",
    ),

  createTestimonial: (payload) =>
    request(
      apiClient.post("/api/testimonials", payload),
      "Unable to create the testimonial.",
    ),

  updateTestimonial: (id, payload) =>
    request(
      apiClient.patch(`/api/testimonials/${id}`, payload),
      "Unable to update the testimonial.",
    ),

  toggleTestimonialPublish: (id) =>
    request(
      apiClient.patch(`/api/testimonials/${id}/publish`),
      "Unable to change the publish state.",
    ),

  deleteTestimonial: (id) =>
    request(
      apiClient.delete(`/api/testimonials/${id}`),
      "Unable to delete the testimonial.",
    ),

  // FAQs ------------------------------------------------------------------
  faqs: (params) =>
    request(
      apiClient.get("/api/admin/faqs", { params: query(params) }),
      "Unable to load FAQs.",
    ),

  createFAQ: (payload) =>
    request(apiClient.post("/api/faqs", payload), "Unable to create the FAQ."),

  updateFAQ: (id, payload) =>
    request(apiClient.patch(`/api/faqs/${id}`, payload), "Unable to update the FAQ."),

  toggleFAQ: (id) =>
    request(apiClient.patch(`/api/faqs/${id}/toggle`), "Unable to change the FAQ state."),

  deleteFAQ: (id) =>
    request(apiClient.delete(`/api/faqs/${id}`), "Unable to delete the FAQ."),

  // Services --------------------------------------------------------------
  services: (params) =>
    request(
      apiClient.get("/api/admin/services", { params: query(params) }),
      "Unable to load services.",
    ),

  // Legal pages -----------------------------------------------------------
  legalPage: (page) =>
    request(
      apiClient.get("/api/admin/" + page),
      "Unable to load the legal page.",
    ),

  updateLegalPage: (page, payload) =>
    request(
      apiClient.put("/api/admin/" + page, payload),
      "Unable to save the legal page.",
    ),
};

export default adminApi;
