<?php
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nombre = $_POST['nombre'];
    $email = $_POST['email'];
    $mensaje = $_POST['mensaje'];

    // AQUÍ PONES TU MAIL CORPORATIVO
    $destinatario = "hola@codeacode.com"; 
    $asunto = "Nuevo Proyecto - Web codeacode";

    $contenido = "Nombre: " . $nombre . "\n";
    $contenido .= "Email: " . $email . "\n";
    $contenido .= "Mensaje: " . $mensaje;

    $header = "From: contacto@codeacode.com" . "\r\n"; // Mail de salida del servidor
    $header .= "Reply-To: " . $email . "\r\n";
    $header .= "X-Mailer: PHP/" . phpversion();

    $mail = mail($destinatario, $asunto, $contenido, $header);

    if ($mail) {
        echo "<script>alert('Mensaje enviado con éxito. ¡Hablamos pronto!'); window.location.href='index.html';</script>";
    } else {
        echo "<script>alert('Error al enviar. Intenta por WhatsApp.'); window.location.href='index.html';</script>";
    }
}
?>