import { getServerConfig } from "./config.js";
import { createEmailSender } from "./email.js";
import { createSupabaseRepository } from "./supabase-repository.js";
import { createWaitlistService } from "./waitlist-service.js";

let runtime;

export function getRuntime() {
  if (runtime) return runtime;
  const config = getServerConfig();
  const repository = createSupabaseRepository(config);
  const emailSender = createEmailSender(config);
  runtime = {
    config,
    service: createWaitlistService({ repository, emailSender, config }),
  };
  return runtime;
}
