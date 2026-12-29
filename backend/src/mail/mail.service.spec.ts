import { Logger, ServiceUnavailableException } from '@nestjs/common';

const { sendMailMock, createTransportMock } = vi.hoisted(() => {
  const sendMail = vi.fn();
  const createTransport = vi.fn(() => ({ sendMail }));
  return { sendMailMock: sendMail, createTransportMock: createTransport };
});

vi.mock('nodemailer', () => ({
  createTransport: createTransportMock,
  default: { createTransport: createTransportMock },
}));

import { MailService } from './mail.service.js';

describe('MailService', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.MAIL_HOST;
    delete process.env.MAIL_PORT;
    delete process.env.MAIL_USER;
    delete process.env.MAIL_PASS;
    delete process.env.MAIL_FROM;
    process.env.NODE_ENV = 'test';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('throws in production when MAIL_HOST is missing', () => {
    process.env.NODE_ENV = 'production';
    expect(() => new MailService()).toThrow('MAIL_HOST');
  });

  it('logs warning in non-production when no transporter is configured', async () => {
    const warnSpy = vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const service = new MailService();

    await expect(service.sendCode('to@x.com', 'OTP', '123456')).resolves.toBeUndefined();
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('123456'));
    expect(createTransportMock).not.toHaveBeenCalled();
  });

  it('strips spaces from gmail password and uses secure: true for port 465', async () => {
    process.env.MAIL_HOST = 'smtp.gmail.com';
    process.env.MAIL_PORT = '465';
    process.env.MAIL_USER = 'me@gmail.com';
    process.env.MAIL_PASS = 'abcd efgh ijkl mnop';
    process.env.MAIL_FROM = 'NoReply <noreply@x.com>';
    sendMailMock.mockResolvedValue({});

    const service = new MailService();
    await service.sendCode('u@x.com', 'Verify', '654321');

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: 'me@gmail.com', pass: 'abcdefghijklmnop' },
    });
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({ from: 'NoReply <noreply@x.com>', to: 'u@x.com', subject: 'Verify' }),
    );
  });

  it('trims password for non-gmail hosts and sets secure: false for port 587', async () => {
    process.env.MAIL_HOST = 'smtp.mailtrap.io';
    process.env.MAIL_USER = 'user';
    process.env.MAIL_PASS = '  my secret  ';
    sendMailMock.mockResolvedValue({});

    const service = new MailService();
    await service.sendCode('u@x.com', 'Sub', '111222');

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.mailtrap.io',
      port: 587,
      secure: false,
      auth: { user: 'user', pass: 'my secret' },
    });
    expect(sendMailMock).toHaveBeenCalledWith(expect.objectContaining({ from: 'user' }));
  });

  it('maps EAUTH / 535 and generic SMTP errors to ServiceUnavailableException', async () => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    process.env.MAIL_HOST = 'smtp.gmail.com';
    process.env.MAIL_USER = 'u@gmail.com';
    process.env.MAIL_PASS = 'bad';
    const service = new MailService();

    sendMailMock.mockRejectedValueOnce({ code: 'EAUTH', message: 'Invalid login' });
    await expect(service.sendCode('u@x.com', 'Sub', '1')).rejects.toThrow(ServiceUnavailableException);

    sendMailMock.mockRejectedValueOnce({ responseCode: 535, message: 'Auth failed' });
    await expect(service.sendCode('u@x.com', 'Sub', '1')).rejects.toThrow(/App Password/);

    sendMailMock.mockRejectedValueOnce(new Error('network timeout'));
    await expect(service.sendCode('u@x.com', 'Sub', '1')).rejects.toThrow(/SMTP/);
  });
});
