// import { HttpInterceptorFn, HttpErrorResponse, HttpResponse } from '@angular/common/http';
// import { inject } from '@angular/core';
// import { MessageService } from 'primeng/api';
// import { catchError, finalize, tap, throwError } from 'rxjs';
// import { LoaderService } from '../services/loader.service';

// export const errorInterceptor: HttpInterceptorFn = (req, next) => {
//     const messageService = inject(MessageService);
//     const loaderService = inject(LoaderService);

//     loaderService.show();


//     return next(req).pipe(
//         tap({
//             next: (event) => {


//                 if (event instanceof HttpResponse) {
//                     const responseBody: any = event.body;
//                     console.log(responseBody);

//                     const responseCode = responseBody?.responseCode;
//                     const description = responseBody?.description || 'Operation completed';
//                     const isSuccess = responseBody.isSuccess === true
//                         || responseCode === 0
//                         || responseBody.result?.responseCode === 0;

//                     if (isSuccess) {
//                         messageService.add({
//                             severity: 'success',
//                             summary: 'Success',
//                             detail: description,
//                             life: 2000
//                         });
//                     } else {
//                         messageService.add({
//                             severity: responseCode === 10 ? 'error' : 'warn',
//                             summary: responseCode === 10 ? 'Error' : 'Warning',
//                             detail: description || 'An unexpected error occurred',
//                             life: 3000
//                         });
//                     }
//                 }
//             },
//             error: (error: HttpErrorResponse) => {
//                 // const err:any =error.error;

//                 let err = error.error.description  ?? error.error.message

//                 console.log('error  ', err);

//                 messageService.add({
//                     severity: 'error',
//                     summary: 'HTTP Error',
//                     detail: `${err}`,
//                     life: 3000
//                 });
//                 // loaderService.hide();
//             }
//         }),
//         finalize(() => loaderService.hide())

//     );


// };
