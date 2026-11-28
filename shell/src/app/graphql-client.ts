import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { map } from 'rxjs';
interface GraphQlResponse<T> { data?: T | null; errors?: { message:string }[]; }
// GraphQL may return HTTP 200 with errors; propagate them through the normal error path.
export function graphql<T>(http:HttpClient, endpoint:string, query:string, variables:Record<string, unknown> = {}) {
  return http.post<GraphQlResponse<T>>(endpoint, { query, variables }).pipe(map(response => {
    if (response.errors?.length || response.data == null) {
      throw new HttpErrorResponse({status:200, statusText:'GraphQL error', url:endpoint,
        error:{message:response.errors?.map(error => error.message).join(' ') || 'The server returned no data.'}});
    }
    return response.data;
  }));
}
