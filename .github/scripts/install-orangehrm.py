import os
import subprocess

import pexpect


def main():
    installer = subprocess.check_output(
        [
            "docker", "compose", "exec", "-T", "orangehrm", "sh", "-c",
            "find / -type f -path '*/installer/console' -print -quit 2>/dev/null",
        ],
        text=True,
    ).strip()

    if not installer:
        raise RuntimeError("OrangeHRM installer/console was not found")

    child = pexpect.spawn(
        "docker",
        [
            "compose", "exec", "orangehrm", "php", installer,
            "install:on-existing-database", "--no-ansi",
        ],
        encoding="utf-8",
        timeout=90,
    )

    questions = [
        ("I accept the terms in the License Agreement", "yes"),
        ("Database Host Name", "db"),
        ("Database Host Port", "3306"),
        ("Database Name", "orangehrm"),
        ("OrangeHRM Database Username", "orangehrm"),
        ("OrangeHRM Database User Password", os.environ["ORANGEHRM_DB_PASSWORD"]),
        ("Enable Data Encryption", "no"),
        ("Organization Name", "QA Portfolio"),
        ("Country", "dominican republic"),
        ("Language", "es"),
        ("Timezone Group", "America"),
        ("Timezone", "America/Santo_Domingo"),
        ("Employee First Name", "QA"),
        ("Employee Last Name", "Admin"),
        ("Email", "qa@example.com"),
        ("Contact Number", ""),
        ("Admin Username", os.environ["ORANGEHRM_USERNAME"]),
        ("Confirm Password", os.environ["ORANGEHRM_PASSWORD"]),
        ("Register your system with OrangeHRM", "no"),
        ("Do you want to start the installer?", "yes"),
    ]

    # OrangeHRM asks for the password before requesting its confirmation.
    confirm_index = next(i for i, item in enumerate(questions) if item[0] == "Confirm Password")
    questions.insert(confirm_index, ("Password", os.environ["ORANGEHRM_PASSWORD"]))

    try:
        for prompt, answer in questions:
            print(f"Installer step: {prompt}", flush=True)
            result = child.expect_exact(
                [prompt, "Do you want to accept the risk and continue?", pexpect.EOF]
            )
            if result == 1:
                raise RuntimeError("OrangeHRM stopped at its system requirements check")
            if result == 2:
                raise RuntimeError(f"Installer exited before the prompt: {prompt}")
            child.sendline(answer)

        child.expect(pexpect.EOF, timeout=240)
    finally:
        child.close()

    if child.exitstatus != 0:
        raise RuntimeError(f"OrangeHRM installer exited with status {child.exitstatus}")


if __name__ == "__main__":
    main()