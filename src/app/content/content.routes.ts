import { HttpClient } from '@angular/common/http';
import { SecurityContext } from '@angular/core';
import { Routes } from '@angular/router';
import { MARKED_EXTENSIONS, provideMarkdown, SANITIZE } from 'ngx-markdown';
import { gfmHeadingId } from 'marked-gfm-heading-id';

import { markdownResolver } from '../markdown.resolver';
import { ContentComponent } from './content.component';

export const contentRoutes: Routes = [
  {
    path: '',
    component: ContentComponent,
    resolve: { content: markdownResolver },
    providers: [
      provideMarkdown({
        loader: HttpClient,
        markedExtensions: [{
          provide: MARKED_EXTENSIONS,
          useFactory: gfmHeadingId,
          multi: true
        }],
        sanitize: {
          provide: SANITIZE,
          useValue: SecurityContext.NONE
        },
      })
    ]
  }
];
