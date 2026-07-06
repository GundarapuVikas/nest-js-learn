import { registerAs } from '@nestjs/config';

// RegisterAs is a function provided by the @nestjs/config package that allows you to define and register a configuration namespace. It helps organize and manage configuration settings in a structured way.
// It by default creates a key for this object and exports is, authConfig.key
export default registerAs('auth', () => ({
  sharedSecret: process.env.SECRET_KEY,
}));
