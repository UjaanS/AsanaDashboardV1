const BASE_URL = "https://app.asana.com/api/1.0";

export class AsanaApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "AsanaApiError";
  }
}

export class AsanaClient {
  constructor(private readonly pat: string) {}

  private async request<T>(path: string, retries = 2): Promise<T> {
    const response = await fetch(`${BASE_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${this.pat}`,
      },
      cache: "no-store",
    });

    if (response.status === 429 && retries > 0) {
      await new Promise((r) => setTimeout(r, (3 - retries) * 1000));
      return this.request<T>(path, retries - 1);
    }

    if (!response.ok) {
      const body = await response.text();
      throw new AsanaApiError(body || "Asana request failed", response.status);
    }

    return response.json() as Promise<T>;
  }

  getMe() {
    return this.request<{ data: { gid: string; name: string } }>("/users/me");
  }

  getWorkspaces() {
    return this.request<{ data: Array<{ gid: string; name: string }> }>("/workspaces");
  }

  getProjects(workspaceGid: string) {
    return this.request<{ data: Array<{ gid: string; name: string; owner?: { name: string } | null; due_date?: string | null }> }>(
      `/projects?workspace=${workspaceGid}&opt_fields=name,owner.name,due_date`,
    );
  }

  getUsers(workspaceGid: string) {
    return this.request<{ data: Array<{ gid: string; name: string; email?: string | null }> }>(
      `/users?workspace=${workspaceGid}&opt_fields=name,email`,
    );
  }

  getTasks(workspaceGid: string) {
    return this.request<{
      data: Array<{
        gid: string;
        name: string;
        assignee?: { gid: string; name: string } | null;
        completed: boolean;
        due_on?: string | null;
        modified_at: string;
        memberships?: Array<{ project: { gid: string; name: string } }>;
        tags?: Array<{ name: string }>;
        custom_fields?: Array<{ name: string; display_value?: string | null }>;
      }>;
    }>(
      `/workspaces/${workspaceGid}/tasks/search?completed=false&limit=100&opt_fields=name,assignee.name,assignee.gid,completed,due_on,modified_at,memberships.project.name,memberships.project.gid,tags.name,custom_fields.name,custom_fields.display_value`,
    );
  }

  getTasksByProject(projectGid: string) {
    return this.request<{
      data: Array<{
        gid: string;
        name: string;
        assignee?: { gid: string; name: string } | null;
        completed: boolean;
        due_on?: string | null;
        modified_at: string;
        memberships?: Array<{ project: { gid: string; name: string } }>;
        tags?: Array<{ name: string }>;
        custom_fields?: Array<{ name: string; display_value?: string | null }>;
      }>;
    }>(
      `/projects/${projectGid}/tasks?limit=100&opt_fields=name,assignee.name,assignee.gid,completed,due_on,modified_at,memberships.project.name,memberships.project.gid,tags.name,custom_fields.name,custom_fields.display_value`,
    );
  }
}
