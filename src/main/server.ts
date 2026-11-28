import { app } from '@main/app';
import { env } from '@main/config/env';

app.listen(env.PORT, () => {
  console.log(`[server]: Servidor rodando em http://localhost:${env.PORT}`);

  console.log(
    `[docs]: Swagger rodando em http://localhost:${env.PORT}/api/docs`,
  );

  console.log(
    `[docs]: Swagger também disponível em http://localhost:${env.PORT}/swagger`,
  );
});
