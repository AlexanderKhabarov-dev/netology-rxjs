import { Injectable } from "@nestjs/common";
import {
  firstValueFrom,
  toArray,
  from,
  map,
  mergeAll,
  take,
  Observable,
} from "rxjs";
import axios from "axios";
import { text } from "express";
import { IParamText } from "./interfaces/text-param";

@Injectable()
export class RxjsService {
  private readonly githubURL = "https://api.github.com/search/repositories?q=";
  private readonly gitlabUrl = "https://gitlab.com/api/v4/projects?search=";

  private getGithub(text: string, count: number): Observable<any> {
    return from(axios.get(`${this.githubURL}${text}`))
      .pipe(
        map((res: any) => res.data.items),
        mergeAll()
      )
      .pipe(take(count));
  }

  private getGitlab(text: string, count: number): Observable<any> {
    return from(axios.get(`${this.gitlabUrl}${text}`))
      .pipe(
        map((res: any) => res.data.items),
        mergeAll()
      )
      .pipe(take(count));
  }

  async searchRepositories({ text, hub }: IParamText): Promise<any> {
    const getHub = hub === "github" ? this.getGithub : this.getGitlab;

    const data$ = getHub(text, 10).pipe(toArray());
    data$.subscribe(() => {});
    return await firstValueFrom(data$);
  }
}
