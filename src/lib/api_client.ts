// Secure API client for portfolio data
// Replaces direct Supabase calls with secure server-side API

interface ApiError {
  error: string;
  details?: string;
  message?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor() {
    // Use relative URL in production, allow override for development
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || '';
  }

  private async fetchData<T>(endpoint: string): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}/api/data${endpoint}`);
      
      if (!response.ok) {
        const errorData: ApiError = await response.json().catch(() => ({
          error: `HTTP ${response.status}: ${response.statusText}`
        }));
        throw new Error(errorData.error || `Request failed with status ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Get all projects
  async getProjects() {
    return this.fetchData<any[]>('?table=projects');
  }

  // Get single project by ID
  async getProject(id: string | number) {
    return this.fetchData<any>(`?table=projects&id=${id}`);
  }

  // Get all experiences
  async getExperiences() {
    return this.fetchData<any[]>('?table=experiences');
  }

  // Get single experience by ID
  async getExperience(id: string | number) {
    return this.fetchData<any>(`?table=experiences&id=${id}`);
  }

  // Get contact details (email, github, linkedin)
  async getContact() {
    return this.fetchData<{ name: string; value: string }[]>('?table=contact');
  }

  // Get about data
  async getAbout() {
    return this.fetchData<any[]>('?table=about');
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
