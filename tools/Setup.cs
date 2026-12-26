using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("The Black Oath")]
[assembly: AssemblyProduct("The Black Oath")]
[assembly: AssemblyVersion("5.4.0.0")]

// One file that holds the whole game. The first start unpacks it for the current user,
// later starts only launch it. No browser and no installation needed.
static class Setup
{
    static Stream Open(string name) { return Assembly.GetExecutingAssembly().GetManifestResourceStream(name); }

    static void Unpack(string root, string target)
    {
        Directory.CreateDirectory(root);
        string tmp = Path.Combine(root, "unpacking-" + Guid.NewGuid().ToString("N"));
        try
        {
            using (var zip = new ZipArchive(Open("game.zip"), ZipArchiveMode.Read)) zip.ExtractToDirectory(tmp);
            Directory.Move(tmp, target);
        }
        catch
        {
            if (Directory.Exists(tmp)) Directory.Delete(tmp, true);
            throw;
        }
        // remove program files of older versions; saved games are stored elsewhere
        foreach (string d in Directory.GetDirectories(root, "build-*"))
            if (!string.Equals(d, target, StringComparison.OrdinalIgnoreCase)) try { Directory.Delete(d, true); } catch { }
    }

    [STAThread]
    static void Main()
    {
        try
        {
            string id; using (var r = new StreamReader(Open("build.txt"))) id = r.ReadToEnd().Trim();
            string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "The Black Oath");
            string target = Path.Combine(root, "build-" + id), exe = Path.Combine(target, "TheBlackOath.exe");
            if (!File.Exists(exe))
            {
                Exception error = null;
                var f = new Form { Text = "The Black Oath", ClientSize = new Size(380, 90), FormBorderStyle = FormBorderStyle.FixedDialog, StartPosition = FormStartPosition.CenterScreen, MaximizeBox = false, MinimizeBox = false, ControlBox = false, BackColor = Color.FromArgb(16, 12, 20), ForeColor = Color.FromArgb(240, 212, 138) };
                f.Controls.Add(new Label { Text = "Preparing the game. This happens only once...", Dock = DockStyle.Top, Height = 48, TextAlign = ContentAlignment.MiddleCenter, Font = new Font("Georgia", 10.5f) });
                f.Controls.Add(new ProgressBar { Style = ProgressBarStyle.Marquee, Left = 24, Top = 52, Width = 332, Height = 14 });
                f.Shown += delegate { new Thread(delegate() { try { Unpack(root, target); } catch (Exception e) { error = e; } f.BeginInvoke((Action)f.Close); }) { IsBackground = false }.Start(); };
                Application.EnableVisualStyles();
                Application.Run(f);
                if (error != null && !File.Exists(exe)) throw error;
            }
            var start = new ProcessStartInfo(exe) { UseShellExecute = false, WorkingDirectory = target };
            start.EnvironmentVariables["BLACKOATH_EXE"] = Assembly.GetExecutingAssembly().Location; // the file that an update replaces
            Process.Start(start);
        }
        catch (Exception e)
        {
            MessageBox.Show("The game could not be started:\n" + e.Message, "The Black Oath", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
