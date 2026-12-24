import { startPostgres, startRedis } from './containers';

/** Starts one Postgres and one Redis for the whole run. Test files share them. */
export default async function globalSetup() {
  const [postgres, redis] = await Promise.all([startPostgres(), startRedis()]);

  process.env.DATABASE_URL = postgres.getConnectionUri();
  process.env.REDIS_URL = redis.getConnectionUrl();

  return async () => {
    await Promise.all([postgres.stop(), redis.stop()]);
  };
}
